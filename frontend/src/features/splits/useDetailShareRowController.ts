import { useState } from 'react'
import { useForgiveShare,useSettleShare,useUnsettleShare,type SplitShare } from '../../api/splits'
import type { Transaction } from '../../api/transactions'
import { useToast } from '../../lib/toast'
import { shareAmounts } from './splitDisplay'

export function useDetailShareRowController({
  share, splitId, payeeName, payeeOptions, onCreatePayee, txnMap, incomeTransactions,
}: {
  share: SplitShare
  splitId: string
  payeeName: string
  payeeOptions: Array<{ id: string; label: string }>
  onCreatePayee: (name: string) => Promise<{ id: string; label: string }>
  txnMap: Record<string, Transaction>
  incomeTransactions: Array<{ id: string; description: string | null; amount: string }>
}) {
  const [editOpen, setEditOpen] = useState(false)
  const [settleOpen, setSettleOpen] = useState(false)
  const [forgiveOpen, setForgiveOpen] = useState(false)
  const [unsettleOpen, setUnsettleOpen] = useState(false)
  const [settleTxnId, setSettleTxnId] = useState('')
  const [settleAmount, setSettleAmount] = useState('')
  const [forgiveAmount, setForgiveAmount] = useState('')

  const settle   = useSettleShare(splitId)
  const forgive  = useForgiveShare(splitId)
  const unsettle = useUnsettleShare(splitId)
  const { toast } = useToast()

  const { paid, forgiven, total, remaining, isResolved, hasActivity } = shareAmounts(share)

  function onTxnSelect(id: string) {
    setSettleTxnId(id)
    const t = incomeTransactions.find(i => i.id === id)
    if (t) setSettleAmount(Math.min(parseFloat(t.amount), remaining).toFixed(2))
  }

  async function handleSettle() {
    if (!settleTxnId) return
    const body: { transaction_id: string; amount?: string } = { transaction_id: settleTxnId }
    if (settleAmount && settleAmount !== incomeTransactions.find(t => t.id === settleTxnId)?.amount)
      body.amount = settleAmount
    try {
      await settle.mutateAsync({ shareId: share.id, body })
      setSettleOpen(false); setSettleTxnId(''); setSettleAmount('')
      toast('Payment recorded.')
    } catch {
      toast('Failed to record settlement. Please try again.', 'error')
    }
  }

  async function handleForgive() {
    try {
      await forgive.mutateAsync({ shareId: share.id, amount: forgiveAmount })
      setForgiveOpen(false); setForgiveAmount('')
      toast('Forgiven amount updated.')
    } catch {
      toast('Failed to set forgiven amount. Please try again.', 'error')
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
    editOpen,
    share,
    splitId,
    payeeOptions,
    onCreatePayee,
    setEditOpen,
    payeeName,
    hasActivity,
    paid,
    forgiven,
    isResolved,
    remaining,
    txnMap,
    setSettleAmount,
    setSettleOpen,
    setForgiveAmount,
    setForgiveOpen,
    setUnsettleOpen,
    settleOpen,
    settleTxnId,
    onTxnSelect,
    incomeTransactions,
    settleAmount,
    setSettleTxnId,
    handleSettle,
    settlePending: settle.isPending,
    forgiveOpen,
    total,
    forgiveAmount,
    handleForgive,
    forgivePending: forgive.isPending,
    unsettleOpen,
  }
}

export type DetailShareRowModel = ReturnType<typeof useDetailShareRowController>
