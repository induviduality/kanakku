import { useDetailShareRowController } from '../../features/splits/useDetailShareRowController'
import { Pencil } from 'lucide-react'
import type { SplitShareStatus } from '../../api/splits'
import ConfirmDialog from '../../ui/components/overlays/ConfirmDialog'
import { EditShareForm } from './EditShareForm'
import { SettlementItem } from './SettlementItem'
import { formatSplitAmount as fmt } from '../../features/splits/splitDisplay'
import type { DetailShareRowModel } from '../../features/splits/useDetailShareRowController'
import { Button } from '../../ui/atoms/Button'
import { Input } from '../../ui/atoms/Input'
import { Select } from '../../ui/atoms/Select'

export function DetailShareRow(props: Parameters<typeof useDetailShareRowController>[0]) {
  const model = useDetailShareRowController(props)

  return <DetailShareRowContent {...model} />
}

const STATUS_BADGES: Record<SplitShareStatus, string> = {
  pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
  settled: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  forgiven: 'bg-surface-3 text-fg-muted',
}

function DetailShareRowContent({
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
  settlePending,
  forgiveOpen,
  total,
  forgiveAmount,
  handleForgive,
  forgivePending,
  unsettleOpen,
}: DetailShareRowModel) {

  return (
    <>
      {editOpen && (
        <EditShareForm
          share={share}
          splitId={splitId}
          payeeOptions={payeeOptions}
          onCreatePayee={onCreatePayee}
          onDone={() => setEditOpen(false)}
        />
      )}
      <tr className="detail-share-row-row">
        {/* Payee */}
        <td className="detail-share-row-cell">
          <div className="detail-share-row-row-centered">
            {share.payee_id
              ? <span className="content-title">{payeeName}</span>
              : <span className="detail-share-row-text">Your share</span>}
            <Button variant="unstyled"
              type="button"
              onClick={() => setEditOpen(true)}
              title="Edit share"
              className="detail-share-row-edit-share"
            >
              <Pencil className="detail-share-row-icon" />
            </Button>
          </div>
        </td>
        {/* Amount + breakdown */}
        <td className="numeric-text detail-share-row-cell-right">
          <div>₹{fmt(share.amount)}</div>
          {hasActivity && (
            <div className="detail-share-row-stack">
              {paid > 0 && <div className="detail-share-row-text-positive">Paid ₹{fmt(paid)}</div>}
              {forgiven > 0 && <div>Forgiven ₹{fmt(forgiven)}</div>}
              {!isResolved && <div className="detail-share-row-text-layout">Due ₹{fmt(remaining)}</div>}
            </div>
          )}
        </td>
        {/* Status */}
        <td className="detail-share-row-cell-center">
          <span className={`detail-share-row-caption ${STATUS_BADGES[share.status]}`}>
            {share.status}
          </span>
        </td>
        {/* Settlements + Actions */}
        <td className="detail-share-row-cell-layout">
          {share.settlements.length > 0 && (
            <ul className="detail-share-row-list">
              {share.settlements.map(s => (
                <SettlementItem key={s.id} s={s} txnMap={txnMap} splitId={splitId} shareId={share.id} />
              ))}
            </ul>
          )}

          <div className="detail-share-row-row-layout">
            {share.payee_id !== null && !isResolved && (
              <>
                <Button variant="unstyled" onClick={() => { setSettleAmount(remaining.toFixed(2)); setSettleOpen(true) }}
                  className="detail-share-row-payment">
                  + Payment
                </Button>
                <Button variant="unstyled" onClick={() => { setForgiveAmount(remaining.toFixed(2)); setForgiveOpen(true) }}
                  className="detail-share-row-action">
                  {forgiven > 0 ? 'Edit forgiven' : 'Forgive'}
                </Button>
              </>
            )}
            {share.payee_id !== null && hasActivity && (
              <Button variant="unstyled" onClick={() => setUnsettleOpen(true)} className="detail-share-row-reset">
                Reset
              </Button>
            )}
          </div>

          {settleOpen && (
            <div className="detail-share-row-overlay">
              <div className="detail-share-row-stack-rounded-surface">
                <h3 className="detail-share-row-link-payment">Link payment</h3>
                <label className="detail-share-row-income-transaction">Income transaction</label>
                <Select value={settleTxnId} onChange={e => onTxnSelect(e.target.value)}>
                  <option value="">Select…</option>
                  {incomeTransactions.map(t => (
                    <option key={t.id} value={t.id}>
                      {t.description ?? t.id.slice(0, 8)} — ₹{t.amount}
                    </option>
                  ))}
                </Select>
                {settleTxnId && (
                  <div>
                    <label className="field-label-muted">
                      Credit amount <span className="detail-share-row-caption-muted-small">(max ₹{fmt(remaining)})</span>
                    </label>
                    <Input type="number" step="0.01" min="0.01" max={remaining}
                      value={settleAmount} onChange={e => setSettleAmount(e.target.value)} />
                  </div>
                )}
                <div className="inline-actions">
                  <Button variant="unstyled" onClick={() => { setSettleOpen(false); setSettleTxnId(''); setSettleAmount('') }}
                    className="detail-share-row-cancel">
                    Cancel
                  </Button>
                  <Button variant="unstyled" onClick={handleSettle} disabled={!settleTxnId || !settleAmount || settlePending}
                    className="detail-share-row-action-layout">
                    {settlePending ? 'Saving…' : 'Confirm'}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {forgiveOpen && (
            <div className="detail-share-row-overlay">
              <div className="detail-share-row-stack-rounded-surface">
                <h3 className="detail-share-row-link-payment">Forgive share</h3>
                {forgiven > 0 && <p className="muted-body">Currently forgiven: ₹{fmt(forgiven)}</p>}
                <div>
                  <label className="field-label-muted">
                    Forgiven amount <span className="detail-share-row-caption-muted-small">(max ₹{fmt(total - paid)})</span>
                  </label>
                  <Input type="number" step="0.01" min="0" max={total - paid}
                    value={forgiveAmount} onChange={e => setForgiveAmount(e.target.value)} />
                  <Button variant="unstyled" onClick={() => setForgiveAmount((total - paid).toFixed(2))}
                    className="detail-share-row-set-to-full-remaining">
                    Set to full remaining
                  </Button>
                </div>
                <div className="inline-actions">
                  <Button variant="unstyled" onClick={() => { setForgiveOpen(false); setForgiveAmount('') }}
                    className="detail-share-row-cancel">
                    Cancel
                  </Button>
                  <Button variant="unstyled" onClick={handleForgive} disabled={!forgiveAmount || forgivePending}
                    className="detail-share-row-action-bordered-surface">
                    {forgivePending ? 'Saving…' : 'Set forgiven'}
                  </Button>
                </div>
              </div>
            </div>
          )}

          <ConfirmDialog
            open={unsettleOpen}
            title="Reset share"
            description="Remove all linked payments and forgiveness for this share."
            onConfirm={confirmReset}
            onCancel={() => setUnsettleOpen(false)}
          />
        </td>
      </tr>
    </>
  )
}
