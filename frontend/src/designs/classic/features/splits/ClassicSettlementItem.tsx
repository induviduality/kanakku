import ConfirmDialog from '../../../../ui/components/overlays/ConfirmDialog'
import { formatSplitAmount } from '../../../../features/splits/splitDisplay'
import type { SettlementItemModel } from '../../../../features/splits/useSettlementItemController'
import { Button } from '../../../../ui/atoms/Button'

export function ClassicSettlementItem({
  confirmUnlink,
  confirmOpen,
  unlinkPending,
  s,
  setConfirmOpen,
  onViewTxn,
  txn,
  label,
  date,
}: SettlementItemModel) {

  const confirmation = (
    <ConfirmDialog
      open={confirmOpen}
      title="Unlink payment"
      description="Remove this linked payment from the share? The transaction itself will not be deleted."
      confirmLabel="Unlink"
      isDestructive
      onConfirm={confirmUnlink}
      onCancel={() => setConfirmOpen(false)}
    />
  )

  return onViewTxn ? (
    <div className="flex items-center justify-between gap-2 py-1.5 border-b border-border last:border-0">
      <Button variant="unstyled" type="button" onClick={() => txn && onViewTxn(txn)} disabled={!txn} className="min-w-0 flex-1 text-left disabled:cursor-default">
        <p className="text-xs text-fg truncate hover:underline">{label}</p>
        <p className="text-xs text-fg-faint kk-mono">₹{formatSplitAmount(s.amount)} · {date}</p>
      </Button>
      <Button variant="unstyled" onClick={() => setConfirmOpen(true)} disabled={unlinkPending} title="Unlink this payment" className="text-xs text-negative-dim hover:underline disabled:opacity-40 shrink-0">×</Button>
      {confirmation}
    </div>
  ) : (
    <li className="flex items-center justify-between gap-2 py-1 text-xs">
      <div className="min-w-0">
        <span className="text-fg truncate block">{label}</span>
        <span className="text-fg-faint kk-mono">₹{formatSplitAmount(s.amount)} · {date}</span>
      </div>
      <Button variant="unstyled" onClick={() => setConfirmOpen(true)} disabled={unlinkPending} className="text-negative-dim hover:underline disabled:opacity-40">×</Button>
      {confirmation}
    </li>
  )
}
