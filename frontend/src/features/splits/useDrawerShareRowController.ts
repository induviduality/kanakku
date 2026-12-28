import { useEffect,useState } from 'react'
import { useForgiveShare,usePatchShare,useSettleShare,useUnsettleShare,type SplitShare } from '../../api/splits'
import { useTransaction,type Transaction } from '../../api/transactions'
import { useToast } from '../../lib/toast'
import { formatSplitAmount as fmt,shareAmounts } from './splitDisplay'

type ActiveAction = 'settle' | 'forgive' | 'edit' | null

export function useDrawerShareRowController({
  share, splitId, payeeName, payeeOptions, onCreatePayee, txnMap, onViewTxn, isExpanded, onToggle,
}: {
  share: SplitShare
  splitId: string
  payeeName: string
  payeeOptions: Array<{ id: string; label: string }>
  onCreatePayee: (name: string) => Promise<{ id: string; label: string }>
  txnMap: Record<string, Transaction>
  onViewTxn: (txn: Transaction) => void
  isExpanded: boolean
  onToggle: () => void
}) {
  const [activeAction, setActiveAction] = useState<ActiveAction>(null)
  const [unsettleOpen, setUnsettleOpen] = useState(false)

  // Settle form state
  const [settleTxnId, setSettleTxnId]   = useState('')
  const [settleAmount, setSettleAmount] = useState('')
  const [settleError, setSettleError]   = useState('')

  // Forgive form state
  const [forgiveAmount, setForgiveAmount] = useState('')
  const [forgiveError, setForgiveError]   = useState('')

  // Edit form state
  const [editPayeeId, setEditPayeeId] = useState<string | null>(share.payee_id ?? null)
  const [editAmount, setEditAmount]   = useState(share.amount)
  const [editError, setEditError]     = useState('')

  const settle   = useSettleShare(splitId)
  const forgive  = useForgiveShare(splitId)
  const unsettle = useUnsettleShare(splitId)
  const patch    = usePatchShare(splitId)
  const { toast } = useToast()

  const { data: selectedTxn } = useTransaction(settleTxnId || undefined)

  const { paid, forgiven, total, remaining, isResolved, hasActivity } = shareAmounts(share)
  const isOwnShare  = share.payee_id === null

  // Reset form state when this row collapses
  useEffect(() => {
    if (!isExpanded) {
      setActiveAction(null)
      setSettleTxnId(''); setSettleAmount('')
      setForgiveAmount('')
      setEditPayeeId(share.payee_id ?? null); setEditAmount(share.amount); setEditError('')
      setSettleError(''); setForgiveError('')
    }
  }, [isExpanded])

  // Sync edit form state on prop changes
  useEffect(() => {
    setEditPayeeId(share.payee_id ?? null)
    setEditAmount(share.amount)
  }, [share.payee_id, share.amount])

  // Pre-fill settle amount when a transaction is selected
  useEffect(() => {
    if (selectedTxn && remaining > 0) {
      setSettleAmount(Math.min(parseFloat(selectedTxn.amount), remaining).toFixed(2))
    }
  }, [selectedTxn?.id])

  function activateAction(action: ActiveAction) {
    setActiveAction(prev => prev === action ? null : action)
    // Reset all form state on switch so forms open with fresh defaults
    setSettleTxnId(''); setSettleAmount('')
    setForgiveAmount(remaining.toFixed(2))
    setEditPayeeId(share.payee_id ?? null); setEditAmount(share.amount); setEditError('')
    setSettleError(''); setForgiveError('')
  }

  async function handleSettle() {
    if (!settleTxnId) return
    setSettleError('')
    const amt = parseFloat(settleAmount)
    if (isNaN(amt) || amt <= 0) {
      setSettleError('Settle amount must be positive')
      return
    }
    if (amt > remaining) {
      setSettleError(`Settle amount cannot exceed remaining amount (₹${fmt(remaining)})`)
      return
    }

    try {
      const body: { transaction_id: string; amount?: string } = { transaction_id: settleTxnId }
      if (settleAmount && settleAmount !== selectedTxn?.amount) body.amount = settleAmount
      await settle.mutateAsync({ shareId: share.id, body })
      setActiveAction(null); setSettleTxnId(''); setSettleAmount('')
      toast('Payment recorded.')
    } catch {
      setSettleError('Failed to record settlement. Please try again.')
      toast('Failed to record settlement. Please try again.', 'error')
    }
  }

  async function handleForgive() {
    setForgiveError('')
    const amt = parseFloat(forgiveAmount)
    if (isNaN(amt) || amt < 0) {
      setForgiveError('Forgiven amount must be non-negative')
      return
    }
    if (amt > total - paid) {
      setForgiveError(`Forgiven amount cannot exceed remaining unpaid balance (₹${fmt(total - paid)})`)
      return
    }

    try {
      await forgive.mutateAsync({ shareId: share.id, amount: forgiveAmount })
      setActiveAction(null); setForgiveAmount('')
      toast('Forgiven amount updated.')
    } catch {
      setForgiveError('Failed to set forgiven amount. Please try again.')
      toast('Failed to set forgiven amount. Please try again.', 'error')
    }
  }

  async function handleEdit() {
    setEditError('')
    if (!editAmount || Number(editAmount) <= 0) { setEditError('Amount must be positive'); return }
    try {
      await patch.mutateAsync({ shareId: share.id, patch: { amount: editAmount, payee_id: editPayeeId ?? null } })
      setActiveAction(null)
      toast('Share updated.')
    } catch {
      setEditError('Save failed. Check that payee is not already on another share.')
      toast('Failed to update share. Please try again.', 'error')
    }
  }
  function confirmReset() {
    unsettle.mutate(share.id, {
      onSuccess: () => { setUnsettleOpen(false); toast('Share reset.') },
      onError: () => toast('Failed to reset share. Please try again.', 'error'),
    })
  }

  return {
    confirmReset,
    onToggle,
    payeeName,
    share,
    isOwnShare,
    isExpanded,
    hasActivity,
    paid,
    forgiven,
    isResolved,
    remaining,
    txnMap,
    splitId,
    onViewTxn,
    activateAction,
    setUnsettleOpen,
    activeAction,
    settleTxnId,
    setSettleTxnId,
    settleAmount,
    setSettleAmount,
    settleError,
    setActiveAction,
    handleSettle,
    settlePending: settle.isPending,
    total,
    forgiveAmount,
    setForgiveAmount,
    forgiveError,
    handleForgive,
    forgivePending: forgive.isPending,
    payeeOptions,
    editPayeeId,
    setEditPayeeId,
    onCreatePayee,
    editAmount,
    setEditAmount,
    editError,
    handleEdit,
    patchPending: patch.isPending,
    unsettleOpen,
  }
}

export type DrawerShareRowModel = ReturnType<typeof useDrawerShareRowController>
