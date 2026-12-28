import { useSettlementItemController } from '../../features/splits/useSettlementItemController'
import ConfirmDialog from '../../ui/components/overlays/ConfirmDialog'
import { formatSplitAmount } from '../../features/splits/splitDisplay'
import type { SettlementItemModel } from '../../features/splits/useSettlementItemController'
import { Button } from '../../ui/atoms/Button'

export function SettlementItem(props: Parameters<typeof useSettlementItemController>[0]) {
  const model = useSettlementItemController(props)

  return <SettlementItemContent {...model} />
}

function SettlementItemContent({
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
    <div className="settlement-item-heading-row">
      <Button variant="unstyled" type="button" onClick={() => txn && onViewTxn(txn)} disabled={!txn} className="settlement-item-action">
        <p className="settlement-item-caption">{label}</p>
        <p className="numeric-text faint-caption">₹{formatSplitAmount(s.amount)} · {date}</p>
      </Button>
      <Button variant="unstyled" onClick={() => setConfirmOpen(true)} disabled={unlinkPending} title="Unlink this payment" className="settlement-item-unlink-this-payment">×</Button>
      {confirmation}
    </div>
  ) : (
    <li className="settlement-item-item">
      <div className="shrinkable-content">
        <span className="settlement-item-text">{label}</span>
        <span className="numeric-text faint-text">₹{formatSplitAmount(s.amount)} · {date}</span>
      </div>
      <Button variant="unstyled" onClick={() => setConfirmOpen(true)} disabled={unlinkPending} className="settlement-item-action-danger-interactive">×</Button>
      {confirmation}
    </li>
  )
}
