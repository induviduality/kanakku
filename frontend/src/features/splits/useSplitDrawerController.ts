import { useQueries } from '@tanstack/react-query'
import { useEffect,useMemo,useState } from 'react'
import { useCreatePayee,usePayees } from '../../api/payees'
import {
useDeleteSplit,
useGetSplit,
type SplitShare,
} from '../../api/splits'
import type { Transaction } from '../../api/transactions'
import { apiGet } from '../../lib/api-client'
import { useToast } from '../../lib/toast'

// ── SplitDrawer ───────────────────────────────────────────────────────────────

interface Props {
  splitId: string | null
  onClose: () => void
}

export function useSplitDrawerController({ splitId, onClose }: Props) {
  const [deleteOpen, setDeleteOpen]       = useState(false)
  const [detailsOpen, setDetailsOpen]     = useState(false)
  const [expandedShareId, setExpandedShareId] = useState<string | null>(null)
  const [isEditing, setIsEditing]         = useState(false)
  const [viewTxn, setViewTxn]             = useState<Transaction | null>(null)

  const { data: split, isLoading } = useGetSplit(splitId)
  const { data: payeesRaw = [] }   = usePayees()
  const deleteSplit                = useDeleteSplit()
  const createPayeeMutation        = useCreatePayee()
  const { toast } = useToast()

  // Reset drawer state when splitId changes
  useEffect(() => {
    setDeleteOpen(false)
    setDetailsOpen(false)
    setExpandedShareId(null)
    setIsEditing(false)
  }, [splitId])

  const payeeMap = useMemo(() => {
    const m: Record<string, string> = {}
    for (const p of payeesRaw) m[p.id] = p.name
    return m
  }, [payeesRaw])

  const payeeOptions = useMemo(() =>
    payeesRaw.map(p => ({ id: p.id, label: p.name }))
  , [payeesRaw])

  // Collect settlement transaction IDs from the loaded split
  const settlementTxnIds = useMemo(() => {
    if (!split) return []
    return [...new Set(split.shares.flatMap(s => s.settlements.map(st => st.transaction_id)))]
  }, [split])

  // Fetch each settlement transaction individually so we always get the description
  const settlementTxnQueries = useQueries({
    queries: settlementTxnIds.map(id => ({
      queryKey: ['transaction', id] as const,
      queryFn: () => apiGet<Transaction>(`/transactions/${id}`),
      staleTime: 5 * 60 * 1000,
    })),
  })

  const txnMap = useMemo(() => {
    const m: Record<string, Transaction> = {}
    for (const q of settlementTxnQueries) {
      if (q.data) m[q.data.id] = q.data
    }
    return m
  }, [settlementTxnQueries])

  const ownShare = split?.shares.find(s => s.payee_id === null)
  const payeeShares = split?.shares.filter(s => s.payee_id !== null) || []
  const netExpense = (
    parseFloat(ownShare?.amount ?? '0') +
    payeeShares.reduce((sum, s) => sum + parseFloat(s.forgiven_amount), 0)
  )

  const totalAmount = split?.shares.reduce((sum, s) => sum + parseFloat(s.amount), 0) ?? 0

  function sharePayeeName(share: SplitShare): string {
    if (share.payee_id === null) return 'Your share'
    return payeeMap[share.payee_id] ?? share.payee_id.slice(0, 8)
  }

  function toggleShare(shareId: string) {
    setExpandedShareId(prev => prev === shareId ? null : shareId)
  }

  async function handleCreatePayee(name: string) {
    try {
      const p = await createPayeeMutation.mutateAsync({ name, type: 'merchant' })
      toast('Payee created.')
      return { id: p.id, label: p.name }
    } catch (err) {
      toast('Failed to create payee. Please try again.', 'error')
      throw err
    }
  }
  function confirmDelete() {
    if (!splitId) return
    deleteSplit.mutate(splitId, {
      onSuccess: () => { setDeleteOpen(false); onClose(); toast('Split deleted.') },
      onError: () => toast('Failed to delete split. Please try again.', 'error'),
    })
  }

  return {
    confirmDelete,
    splitId,
    onClose,
    isEditing,
    split,
    setIsEditing,
    setDeleteOpen,
    isLoading,
    totalAmount,
    netExpense,
    sharePayeeName,
    payeeOptions,
    handleCreatePayee,
    txnMap,
    setViewTxn,
    expandedShareId,
    toggleShare,
    setDetailsOpen,
    detailsOpen,
    deleteOpen,
    viewTxn,
  }
}

export type SplitDrawerModel = ReturnType<typeof useSplitDrawerController>
