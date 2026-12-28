import { useQueries,useQueryClient } from '@tanstack/react-query'
import { useMemo,useState } from 'react'
import { useCreatePayee,usePayees } from '../../api/payees'
import {
useCreateSplit,
useListSplits,
useUpdateSplit,
type Split,
type SplitShareCreate,
} from '../../api/splits'
import type { Transaction } from '../../api/transactions'
import { apiGet } from '../../lib/api-client'
import { useToast } from '../../lib/toast'

// ── Helpers ──────────────────────────────────────────────────────────────────

const EPS = 0.005

function n(v: string | number | null | undefined): number {
  const x = Number(v)
  return Number.isFinite(x) ? x : 0
}

function inr(v: number): string {
  return v.toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })
}

function txnLabel(
  t: { description: string | null; payee_id: string | null },
  payeeMap: Record<string, string>,
): string {
  if (t.description) return t.description
  if (t.payee_id && payeeMap[t.payee_id]) return payeeMap[t.payee_id]
  return 'Transaction'
}

function txnDate(t: Transaction): string {
  return new Date(t.transacted_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })
}

interface PayeeShare {
  key: string
  payeeId: string | null
  amount: string
  /** Errors are only shown once the user has interacted with this card. */
  touched: boolean
  linkOpen: boolean
  settlementIds: string[]
  forgivenAmount: string
}

function newPayeeShare(): PayeeShare {
  return { key: crypto.randomUUID(), payeeId: null, amount: '', touched: false, linkOpen: false, settlementIds: [], forgivenAmount: '' }
}

// ── Component ────────────────────────────────────────────────────────────────

interface Props {
  initialSplit?: Split
  onClose: () => void
  onSuccess?: (splitId: string) => void
}

export function useSplitFormController({ initialSplit, onClose, onSuccess }: Props) {
  const queryClient = useQueryClient()
  const { data: payees } = usePayees()
  const { data: existingSplits } = useListSplits()
  const createPayee = useCreatePayee()
  const createSplit = useCreateSplit()
  const updateSplit = useUpdateSplit()
  const { toast } = useToast()

  // Picker opens by default when creating (nothing selected yet), collapsed when editing.
  const [pickerOpen, setPickerOpen] = useState(() => !initialSplit)
  const [notes, setNotes] = useState(() => initialSplit?.notes ?? '')
  const [selectedExpenseIds, setSelectedExpenseIds] = useState<string[]>(() => initialSplit?.expense_transaction_ids ?? [])
  const [myShare, setMyShare] = useState(() => {
    if (!initialSplit) return ''
    const own = initialSplit.shares.find(s => s.payee_id === null)
    return own ? own.amount : ''
  })
  // Edit mode with no own share on the split implies the user excluded
  // themselves already; default the checkbox to match.
  const [excludeMe, setExcludeMe] = useState(
    () => !!initialSplit && !initialSplit.shares.some(s => s.payee_id === null),
  )
  const [shares, setShares] = useState<PayeeShare[]>(() => {
    if (!initialSplit) return []
    return initialSplit.shares
      .filter(s => s.payee_id !== null)
      .map(s => ({
        key: crypto.randomUUID(),
        payeeId: s.payee_id,
        amount: s.amount,
        touched: true,
        linkOpen: false,
        settlementIds: s.settlements.map(st => st.transaction_id),
        forgivenAmount: Number(s.forgiven_amount) > 0 ? s.forgiven_amount : '',
      }))
  })
  const [submitError, setSubmitError] = useState('')

  const payeeMap = useMemo(() => {
    const m: Record<string, string> = {}
    for (const p of payees ?? []) m[p.id] = p.name
    return m
  }, [payees])

  const alreadySplitExpenseIds = useMemo(() => {
    const ids: string[] = []
    for (const sp of existingSplits ?? []) {
      if (initialSplit && sp.id === initialSplit.id) continue
      for (const id of sp.expense_transaction_ids ?? []) ids.push(id)
    }
    return ids
  }, [existingSplits, initialSplit])

  const usedIncomeIds = useMemo(() => {
    const s = new Set<string>()
    for (const sp of existingSplits ?? []) {
      if (initialSplit && sp.id === initialSplit.id) continue
      for (const sh of sp.shares)
        for (const st of sh.settlements) s.add(st.transaction_id)
    }
    return s
  }, [existingSplits, initialSplit])

  // ── Transaction resolution ─────────────────────────────────────────────────
  // Resolve every referenced transaction by id. The picker primes the
  // ['transaction', id] cache on select, so these queries usually hit cache;
  // fetching per id also covers pre-selected ids from edit mode. This is the
  // single source of truth — no date-window pool, so transactions picked from
  // "last year" / "all time" search results always resolve correctly.
  const referencedIds = useMemo(
    () => [...new Set([...selectedExpenseIds, ...shares.flatMap(s => s.settlementIds)])],
    [selectedExpenseIds, shares],
  )
  const txnQueries = useQueries({
    queries: referencedIds.map(id => ({
      queryKey: ['transaction', id] as const,
      queryFn: () => apiGet<Transaction>(`/transactions/${id}`),
      staleTime: 5 * 60 * 1000,
    })),
  })
  const txnMap = useMemo(() => {
    const m: Record<string, Transaction> = {}
    for (const q of txnQueries) {
      if (q.data) m[q.data.id] = q.data
    }
    return m
  }, [txnQueries])
  const isResolving = txnQueries.some(q => q.isLoading)

  // ── Derived totals ─────────────────────────────────────────────────────────
  const totalExpense = useMemo(() =>
    selectedExpenseIds.reduce((sum, id) => sum + n(txnMap[id]?.amount), 0)
  , [selectedExpenseIds, txnMap])
  const myShareNum       = excludeMe ? 0 : n(myShare)
  const payeeSharesTotal = shares.reduce((s, p) => s + n(p.amount), 0)
  const allocated        = myShareNum + payeeSharesTotal
  const balance          = allocated - totalExpense

  function settledTotal(p: PayeeShare): number {
    return p.settlementIds.reduce((s, id) => s + n(txnMap[id]?.amount), 0)
  }

  // ── Validation ─────────────────────────────────────────────────────────────
  const payeeError: Record<string, string> = {}
  const seenPayees = new Set<string>()
  for (const p of shares) {
    if (!p.payeeId) {
      payeeError[p.key] = 'Choose a payee for this share.'
    } else if (seenPayees.has(p.payeeId)) {
      payeeError[p.key] = 'This payee already has a share.'
    } else {
      seenPayees.add(p.payeeId)
    }
    if (!payeeError[p.key] && n(p.amount) <= 0)
      payeeError[p.key] = 'Enter a valid amount for this payee.'
    if (!payeeError[p.key] && settledTotal(p) - n(p.amount) > EPS)
      payeeError[p.key] = `Linked payments (₹${inr(settledTotal(p))}) cannot exceed this payee's share (₹${inr(n(p.amount))}).`
    if (!payeeError[p.key] && n(p.forgivenAmount) < 0)
      payeeError[p.key] = 'Forgiven amount cannot be negative.'
    if (!payeeError[p.key] && settledTotal(p) + n(p.forgivenAmount) - n(p.amount) > EPS)
      payeeError[p.key] = `Linked payments + forgiven (₹${inr(settledTotal(p) + n(p.forgivenAmount))}) cannot exceed this payee's share (₹${inr(n(p.amount))}).`
  }

  const errors: string[] = []
  if (selectedExpenseIds.length === 0) errors.push('Select at least one expense transaction.')
  if (myShareNum < 0) errors.push('Your share cannot be negative.')
  if (selectedExpenseIds.length > 0 && Math.abs(balance) > EPS)
    errors.push(`Shares must add up to ₹${inr(totalExpense)}.`)
  errors.push(...Object.values(payeeError))

  const isPending = createSplit.isPending || updateSplit.isPending
  const canSubmit = errors.length === 0 && !isPending && !isResolving

  // ── Mutators ───────────────────────────────────────────────────────────────
  function updateShare(key: string, patch: Partial<PayeeShare>) {
    setShares(prev => prev.map(p => (p.key === key ? { ...p, ...patch } : p)))
  }
  function removeShare(key: string) {
    setShares(prev => prev.filter(p => p.key !== key))
  }
  function updateSettlements(key: string, newIds: string[]) {
    setShares(prev => prev.map(p => {
      if (p.key !== key) return p
      if (p.touched) return { ...p, settlementIds: newIds }
      // Amount owed mirrors the linked payments until the user manually edits it.
      // Read straight from the query cache (not the local txnMap) — the picker
      // primes a just-picked id's cache entry synchronously, before this
      // component's own useQueries has re-run to pick it up.
      const settledSum = newIds.reduce((s, id) => {
        const cached = txnMap[id] ?? queryClient.getQueryData<Transaction>(['transaction', id])
        return s + n(cached?.amount)
      }, 0)
      return { ...p, settlementIds: newIds, amount: settledSum.toFixed(2) }
    }))
  }
  function removeExpense(id: string) {
    setSelectedExpenseIds(prev => prev.filter(x => x !== id))
  }
  function myShareRemainder() {
    setMyShare(Math.max(0, totalExpense - payeeSharesTotal).toFixed(2))
  }
  function payeeRemainder(key: string) {
    const others = shares.filter(p => p.key !== key).reduce((s, p) => s + n(p.amount), 0)
    updateShare(key, { amount: Math.max(0, totalExpense - myShareNum - others).toFixed(2), touched: true })
  }

  async function handleInlineCreatePayee(name: string) {
    try {
      const created = await createPayee.mutateAsync({ name, type: 'person' })
      toast('Payee created.')
      return { id: created.id, label: created.name }
    } catch (err) {
      toast('Failed to create payee. Please try again.', 'error')
      throw err
    }
  }

  async function handleSubmit() {
    setSubmitError('')
    const body: { expense_transaction_ids: string[]; notes?: string; shares: SplitShareCreate[] } = {
      expense_transaction_ids: selectedExpenseIds,
      shares: [],
    }
    if (notes.trim()) body.notes = notes.trim()
    if (myShareNum > 0) body.shares.push({ payee_id: null, amount: myShareNum.toFixed(2) })
    for (const p of shares) {
      body.shares.push({
        payee_id: p.payeeId,
        amount: n(p.amount).toFixed(2),
        ...(p.settlementIds.length > 0 && { settlement_transaction_ids: p.settlementIds }),
        ...(n(p.forgivenAmount) > 0 && { forgiven_amount: n(p.forgivenAmount).toFixed(2) }),
      })
    }
    try {
      if (initialSplit) {
        const updated = await updateSplit.mutateAsync({ splitId: initialSplit.id, body })
        onSuccess?.(updated.id)
        toast('Split updated.')
      } else {
        const created = await createSplit.mutateAsync(body)
        onSuccess?.(created.id)
        toast('Split created.')
      }
      onClose()
    } catch {
      const msg = initialSplit
        ? 'Failed to update split. Please check the details and try again.'
        : 'Failed to create split. Please check the details and try again.'
      setSubmitError(msg)
      toast(msg, 'error')
    }
  }

  const payeeOptions = (payees ?? []).map(p => ({ id: p.id, label: p.name }))
  const allocatedPct = totalExpense > 0 ? Math.min(1, allocated / totalExpense) : 0
  const balanceOk    = Math.abs(balance) <= EPS && selectedExpenseIds.length > 0
  const remaining    = Math.max(0, totalExpense - allocated)
  return {
    txnMap,
    txnDate,
    txnLabel,
    payeeMap,
    inr,
    n,
    selectedExpenseIds,
    removeExpense,
    isResolving,
    totalExpense,
    pickerOpen,
    setPickerOpen,
    setSelectedExpenseIds,
    alreadySplitExpenseIds,
    excludeMe,
    setExcludeMe,
    myShare,
    setMyShare,
    myShareRemainder,
    shares,
    payeeOptions,
    updateShare,
    handleInlineCreatePayee,
    removeShare,
    payeeRemainder,
    updateSettlements,
    usedIncomeIds,
    payeeError,
    setShares,
    newPayeeShare,
    balanceOk,
    allocated,
    allocatedPct,
    remaining,
    myShareNum,
    submitError,
    notes,
    setNotes,
    onClose,
    handleSubmit,
    canSubmit,
    initialSplit,
    updateSplitPending: updateSplit.isPending,
    createSplitPending: createSplit.isPending,
  }
}

export type SplitFormModel = ReturnType<typeof useSplitFormController>
