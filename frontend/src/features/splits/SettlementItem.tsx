import { useState } from 'react'
import type { SplitShareSettlement } from '../../api/splits'
import { useUnlinkSettlement } from '../../api/splits'
import type { Transaction } from '../../api/transactions'
import ConfirmDialog from '../../components/ConfirmDialog'
import { useToast } from '../../lib/toast'
import { Button } from '../../ui/atoms/Button'
import { formatSplitAmount } from './splitDisplay'

interface Props {
  s: SplitShareSettlement
  txnMap: Record<string, Transaction>
  splitId: string
  shareId: string
  onViewTxn?: (txn: Transaction) => void
}

export function SettlementItem({ s, txnMap, splitId, shareId, onViewTxn }: Props) {
  const unlink = useUnlinkSettlement(splitId)
  const { toast } = useToast()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const txn = txnMap[s.transaction_id]
  const label = txn?.description ?? `Payment ${s.transaction_id.slice(0, 8)}…`
  const date = new Date(txn?.transacted_at ?? s.created_at).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', ...(onViewTxn ? {} : { year: 'numeric' }),
  })

  const confirmation = (
    <ConfirmDialog
      open={confirmOpen}
      title="Unlink payment"
      description="Remove this linked payment from the share? The transaction itself will not be deleted."
      confirmLabel="Unlink"
      isDestructive
      onConfirm={() => {
        unlink.mutate({ shareId, settlementId: s.id }, {
          onSuccess: () => { setConfirmOpen(false); toast('Payment unlinked.') },
          onError: () => toast('Failed to unlink payment. Please try again.', 'error'),
        })
      }}
      onCancel={() => setConfirmOpen(false)}
    />
  )

  return onViewTxn ? (
    <div className="flex items-center justify-between gap-2 py-1.5 border-b border-border last:border-0">
      <Button variant="unstyled" type="button" onClick={() => txn && onViewTxn(txn)} disabled={!txn} className="min-w-0 flex-1 text-left disabled:cursor-default">
        <p className="text-xs text-fg truncate hover:underline">{label}</p>
        <p className="text-xs text-fg-faint kk-mono">₹{formatSplitAmount(s.amount)} · {date}</p>
      </Button>
      <Button variant="unstyled" onClick={() => setConfirmOpen(true)} disabled={unlink.isPending} title="Unlink this payment" className="text-xs text-negative-dim hover:underline disabled:opacity-40 shrink-0">×</Button>
      {confirmation}
    </div>
  ) : (
    <li className="flex items-center justify-between gap-2 py-1 text-xs">
      <div className="min-w-0">
        <span className="text-fg truncate block">{label}</span>
        <span className="text-fg-faint kk-mono">₹{formatSplitAmount(s.amount)} · {date}</span>
      </div>
      <Button variant="unstyled" onClick={() => setConfirmOpen(true)} disabled={unlink.isPending} className="text-negative-dim hover:underline disabled:opacity-40">×</Button>
      {confirmation}
    </li>
  )
}
