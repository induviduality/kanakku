import { useNavigate,useSearch } from '@tanstack/react-router'
import { useMemo,useRef,useState } from 'react'
import { useAccounts } from '../../api/accounts'
import { useCategories } from '../../api/categories'
import { usePayees } from '../../api/payees'
import { useListSplits,type Split } from '../../api/splits'
import { useTags } from '../../api/tags'
import {
useDeleteTransaction,
usePatchTransaction,
useTransactions,
type Transaction,
type TransactionFilters,
type TransactionType,
} from '../../api/transactions'
import { getErrorDetail } from '../../lib/api-client'
import { formatMoneyAmount } from '../../lib/money'
import { usePeriod } from '../../lib/period-context'
import { useToast } from '../../lib/toast'
import type { FiltersState } from './TransactionFilters'

function formatAmount(t: Transaction): string {
  const sign = t.type === 'expense' ? '-' : t.type === 'transfer' ? '⇄' : '+'
  return `${sign}${t.currency} ${formatMoneyAmount(Number(t.amount), { minimumFractionDigits: 2 })}`
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

const EMPTY_FILTERS: FiltersState = {
  type: '', account_id: '', payee_id: '', category_id: '', tag_id: '',
}

// ─────────────────────────────────────────────────────────────────────────────

const PAGE_SIZE_OPTIONS = [10, 20, 30, 50, 100]

const DEFAULT_PAGE_SIZE = 30

export function useTransactionsPageController() {
  const navigate = useNavigate()
  const { dashboardParams, rangeStart, rangeEnd } = usePeriod()

  // URL is the source of truth for filters, sort, and pagination so state survives navigation.
  const rawSearch = useSearch({ strict: false }) as Record<string, string>
  const urlType       = (rawSearch.txn_type ?? '') as TransactionType | ''
  const urlAccountId  = rawSearch.account_id ?? ''
  const urlPayeeId    = rawSearch.payee_id ?? ''
  const urlCategoryId = rawSearch.category_id ?? ''
  const urlTagId      = rawSearch.tag_id ?? ''
  const urlSortBy     = (rawSearch.sort_by ?? 'transacted_at') as 'transacted_at' | 'amount'
  const urlSortDir    = (rawSearch.sort_dir ?? 'desc') as 'asc' | 'desc'
  const urlPageSize   = Number(rawSearch.page_size) || DEFAULT_PAGE_SIZE
  const urlPage       = Math.max(1, Number(rawSearch.page) || 1)
  const urlCursor     = rawSearch.cursor || undefined

  // pendingFilters: what's shown in the filter form before the user clicks Apply
  const [pendingFilters, setPendingFilters] = useState<FiltersState>(() => ({
    type: urlType,
    account_id: urlAccountId,
    payee_id: urlPayeeId,
    category_id: urlCategoryId,
    tag_id: urlTagId,
  }))

  // In-session cursor map: page number → cursor needed to load that page.
  const [cursorMap, setCursorMap] = useState<Map<number, string | undefined>>(() => {
    const m = new Map<number, string | undefined>()
    m.set(1, undefined)
    if (urlPage > 1 && urlCursor) m.set(urlPage, urlCursor)
    return m
  })

  // UI-only state
  const [deleteTarget, setDeleteTarget] = useState<Transaction | null>(null)
  const [deleteBlockedMessage, setDeleteBlockedMessage] = useState<string | null>(null)
  const [drawerTransaction, setDrawerTransaction] = useState<Transaction | null>(null)
  const [drawerSplitId, setDrawerSplitId] = useState<string | null>(null)
  const [drawerSplitTitle, setDrawerSplitTitle] = useState<string | null>(null)
  const [showFilters, setShowFilters] = useState(false)
  const [editingDescId, setEditingDescId] = useState<string | null>(null)
  const [editingDescValue, setEditingDescValue] = useState('')

  const fetchCursor = cursorMap.get(urlPage) ?? urlCursor

  function pushSearch(updates: Record<string, string | number | undefined>) {
    navigate({
      to: '/transactions',
      search: { ...rawSearch, ...updates } as Record<string, string>,
    })
  }

  const appliedFilters = useMemo<TransactionFilters>(() => {
    const q: TransactionFilters = {}
    if (urlType)       q.type = urlType as TransactionType
    if (urlAccountId)  q.account_id = urlAccountId
    if (urlPayeeId)    q.payee_id = urlPayeeId
    if (urlCategoryId) q.category_id = urlCategoryId
    if (urlTagId)      q.tag_id = urlTagId
    if (urlSortBy !== 'transacted_at') q.sort_by = urlSortBy
    if (urlSortDir !== 'desc') q.sort_dir = urlSortDir
    return q
  }, [urlType, urlAccountId, urlPayeeId, urlCategoryId, urlTagId, urlSortBy, urlSortDir])

  const activeFilters = useMemo<TransactionFilters>(() => ({
    ...appliedFilters,
    ...(dashboardParams.start_date && { from: rangeStart }),
    ...(dashboardParams.end_date && { to: rangeEnd }),
  }), [appliedFilters, dashboardParams, rangeStart, rangeEnd])

  const { data: accounts = [] } = useAccounts()
  const { data: payees = [] } = usePayees()
  const { data: categories = [] } = useCategories()
  const { data: tags = [] } = useTags()
  const { data: splitsData } = useListSplits()
  const deleteTxn = useDeleteTransaction()
  const patchTxn = usePatchTransaction()
  const { toast } = useToast()
  const { data: txnData, isLoading } = useTransactions(activeFilters, urlPageSize, fetchCursor)

  function startEditDesc(t: Transaction, e: React.MouseEvent) {
    e.stopPropagation()
    setEditingDescId(t.id)
    setEditingDescValue(t.description ?? '')
  }

  async function saveEditDesc(t: Transaction) {
    const trimmed = editingDescValue.trim()
    if (trimmed !== (t.description ?? '')) {
      try {
        await patchTxn.mutateAsync({ id: t.id, patch: { description: trimmed } })
        toast('Transaction updated.')
      } catch {
        toast('Failed to update transaction. Please try again.', 'error')
      }
    }
    setEditingDescId(null)
  }

  function cancelEditDesc() {
    setEditingDescId(null)
  }

  const splitsBySettlementTxnId = useMemo(() => {
    const map = new Map<string, Split>()
    for (const s of splitsData ?? []) {
      if (s.deleted_at) continue
      for (const sh of s.shares) {
        for (const settlement of sh.settlements) {
          map.set(settlement.transaction_id, s)
        }
      }
    }
    return map
  }, [splitsData])

  const allItems = txnData?.items ?? []
  const total = txnData?.total ?? 0
  const totalInflow = parseFloat(txnData?.total_inflow ?? '0')
  const totalOutflow = parseFloat(txnData?.total_outflow ?? '0')
  const openingBalance = parseFloat(txnData?.opening_balance ?? '0')
  const closingBalance = parseFloat(txnData?.closing_balance ?? '0')
  const hasDateFilter = !!(activeFilters.from || activeFilters.to)
  const nextCursor = txnData?.next_cursor ?? null
  const totalPages = Math.max(1, Math.ceil(total / urlPageSize))
  const showPagination = total > urlPageSize || urlPage > 1

  const topRef = useRef<HTMLElement>(null)

  function goNext() {
    if (!nextCursor) return
    const newPage = urlPage + 1
    setCursorMap((prev) => new Map(prev).set(newPage, nextCursor))
    pushSearch({ page: newPage, cursor: nextCursor })
    topRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  function goPrev() {
    if (urlPage <= 1) return
    const prevPage = urlPage - 1
    const hasPrevCursor = cursorMap.has(prevPage)
    const targetPage   = (prevPage > 1 && !hasPrevCursor) ? 1 : prevPage
    const targetCursor = cursorMap.get(targetPage)
    pushSearch({ page: targetPage, cursor: targetCursor })
    topRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  // Pending multi-select arrays (derived from pendingFilters strings)

  function applyFilters() {
    setCursorMap(new Map([[1, undefined]]))
    pushSearch({
      txn_type: pendingFilters.type || undefined,
      account_id: pendingFilters.account_id || undefined,
      payee_id: pendingFilters.payee_id || undefined,
      category_id: pendingFilters.category_id || undefined,
      tag_id: pendingFilters.tag_id || undefined,
      page: 1, cursor: undefined,
    })
    setShowFilters(false)
  }

  function clearFilters() {
    setPendingFilters(EMPTY_FILTERS)
    setCursorMap(new Map([[1, undefined]]))
    pushSearch({
      txn_type: undefined, account_id: undefined, payee_id: undefined,
      category_id: undefined, tag_id: undefined, page: 1, cursor: undefined,
    })
  }

  function changePageSize(size: number) {
    setCursorMap(new Map([[1, undefined]]))
    pushSearch({ page_size: size, page: 1, cursor: undefined })
  }

  function changeSort(by: string, dir: string) {
    setCursorMap(new Map([[1, undefined]]))
    pushSearch({ sort_by: by, sort_dir: dir, page: 1, cursor: undefined })
  }

  function openDrawer(t: Transaction) {
    setDrawerTransaction(t)
    const settlementSplit = splitsBySettlementTxnId.get(t.id)
    setDrawerSplitId(settlementSplit?.id ?? t.split_id ?? null)
    if (settlementSplit) {
      const expenseTxn = allItems.find(item => settlementSplit.expense_transaction_ids.includes(item.id))
      setDrawerSplitTitle(expenseTxn?.description ?? null)
    } else if (t.is_split) {
      setDrawerSplitTitle(t.description)
    } else {
      setDrawerSplitTitle(null)
    }
  }

  const hasActiveFilters = !!(urlType || urlAccountId || urlPayeeId || urlCategoryId || urlTagId)

  const activeAccounts = accounts.filter((a) => !a.deleted_at)
  const activePayees   = payees.filter((p) => !p.deleted_at)
  const activeCategories = categories.filter((c) => !c.deleted_at)
  const activeTags     = tags.filter((t) => !t.deleted_at)
  async function confirmDelete() {
    if (deleteTarget) {
      try {
        await deleteTxn.mutateAsync(deleteTarget.id)
        toast('Transaction deleted.')
      } catch (err) {
        if (err instanceof Response && err.status === 409) {
          setDeleteBlockedMessage(
            await getErrorDetail(err, 'This transaction cannot be deleted.')
          )
        } else {
          toast('Failed to delete transaction. Please try again.', 'error')
        }
      }
    }
    setDeleteTarget(null)
  }

  return {
    confirmDelete,
    topRef,
    urlSortBy,
    changeSort,
    urlSortDir,
    showPagination,
    urlPageSize,
    changePageSize,
    PAGE_SIZE_OPTIONS,
    setShowFilters,
    hasActiveFilters,
    navigate,
    showFilters,
    pendingFilters,
    setPendingFilters,
    activeAccounts,
    activePayees,
    activeCategories,
    activeTags,
    applyFilters,
    clearFilters,
    isLoading,
    allItems,
    total,
    totalInflow,
    totalOutflow,
    hasDateFilter,
    openingBalance,
    closingBalance,
    urlPage,
    totalPages,
    accounts,
    payees,
    splitsBySettlementTxnId,
    openDrawer,
    formatDate,
    editingDescId,
    editingDescValue,
    setEditingDescValue,
    saveEditDesc,
    cancelEditDesc,
    startEditDesc,
    formatAmount,
    setDeleteTarget,
    nextCursor,
    goPrev,
    goNext,
    deleteTarget,
    setDeleteBlockedMessage,
    deleteBlockedMessage,
    drawerTransaction,
    drawerSplitId,
    drawerSplitTitle,
    setDrawerTransaction,
    setDrawerSplitId,
    setDrawerSplitTitle,
  }
}

export type TransactionsPageModel = ReturnType<typeof useTransactionsPageController>
