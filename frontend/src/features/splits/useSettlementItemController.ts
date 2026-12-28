import { useState } from 'react'
import type { SplitShareSettlement } from '../../api/splits'
import { useUnlinkSettlement } from '../../api/splits'
import type { Transaction } from '../../api/transactions'
import { useToast } from '../../lib/toast'

interface Props {
  s: SplitShareSettlement
  txnMap: Record<string, Transaction>
  splitId: string
  shareId: string
  onViewTxn?: (txn: Transaction) => void
}

export function useSettlementItemController({ s, txnMap, splitId, shareId, onViewTxn }: Props) {
  const unlink = useUnlinkSettlement(splitId)
  const { toast } = useToast()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const txn = txnMap[s.transaction_id]
  const label = txn?.description ?? `Payment ${s.transaction_id.slice(0, 8)}…`
  const date = new Date(txn?.transacted_at ?? s.created_at).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', ...(onViewTxn ? {} : { year: 'numeric' }),
  })
  function confirmUnlink() {
    unlink.mutate({ shareId, settlementId: s.id }, {
      onSuccess: () => { setConfirmOpen(false); toast('Payment unlinked.') },
      onError: () => toast('Failed to unlink payment. Please try again.', 'error'),
    })
  }

  return {
    confirmUnlink,
    confirmOpen,
    unlinkPending: unlink.isPending,
    s,
    setConfirmOpen,
    onViewTxn,
    txn,
    label,
    date,
  }
}

export type SettlementItemModel = ReturnType<typeof useSettlementItemController>
