import { Pencil } from 'lucide-react'
import type { SplitShareStatus } from '../../../../api/splits'
import ConfirmDialog from '../../../../ui/components/overlays/ConfirmDialog'
import { EditShareForm } from '../../../../features/splits/EditShareForm'
import { SettlementItem } from '../../../../features/splits/SettlementItem'
import { formatSplitAmount as fmt } from '../../../../features/splits/splitDisplay'
import type { DetailShareRowModel } from '../../../../features/splits/useDetailShareRowController'
import { Button } from '../../../../ui/atoms/Button'
import { Input } from '../../../../ui/atoms/Input'
import { Select } from '../../../../ui/atoms/Select'

const STATUS_BADGES: Record<SplitShareStatus, string> = {
  pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
  settled: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  forgiven: 'bg-surface-3 text-fg-muted',
}

export function ClassicDetailShareRow({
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
      <tr className="border-t border-gray-200 dark:border-border align-top">
        {/* Payee */}
        <td className="py-3 px-4 text-sm">
          <div className="flex items-center gap-1.5">
            {share.payee_id
              ? <span className="font-medium text-fg">{payeeName}</span>
              : <span className="text-fg-muted italic">Your share</span>}
            <Button variant="unstyled"
              type="button"
              onClick={() => setEditOpen(true)}
              title="Edit share"
              className="text-fg-faint hover:text-accent transition-colors"
            >
              <Pencil className="w-3 h-3" />
            </Button>
          </div>
        </td>
        {/* Amount + breakdown */}
        <td className="py-3 px-4 text-sm text-right kk-mono">
          <div>₹{fmt(share.amount)}</div>
          {hasActivity && (
            <div className="text-xs text-fg-faint space-y-0.5 mt-0.5">
              {paid > 0 && <div className="text-positive-dim">Paid ₹{fmt(paid)}</div>}
              {forgiven > 0 && <div>Forgiven ₹{fmt(forgiven)}</div>}
              {!isResolved && <div className="text-warning-dim">Due ₹{fmt(remaining)}</div>}
            </div>
          )}
        </td>
        {/* Status */}
        <td className="py-3 px-4 text-center">
          <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_BADGES[share.status]}`}>
            {share.status}
          </span>
        </td>
        {/* Settlements + Actions */}
        <td className="py-3 px-4">
          {share.settlements.length > 0 && (
            <ul className="mb-2 space-y-0.5">
              {share.settlements.map(s => (
                <SettlementItem key={s.id} s={s} txnMap={txnMap} splitId={splitId} shareId={share.id} />
              ))}
            </ul>
          )}

          <div className="flex flex-wrap gap-2">
            {share.payee_id !== null && !isResolved && (
              <>
                <Button variant="unstyled" onClick={() => { setSettleAmount(remaining.toFixed(2)); setSettleOpen(true) }}
                  className="text-xs text-green-700 hover:underline">
                  + Payment
                </Button>
                <Button variant="unstyled" onClick={() => { setForgiveAmount(remaining.toFixed(2)); setForgiveOpen(true) }}
                  className="text-xs text-gray-500 hover:underline">
                  {forgiven > 0 ? 'Edit forgiven' : 'Forgive'}
                </Button>
              </>
            )}
            {share.payee_id !== null && hasActivity && (
              <Button variant="unstyled" onClick={() => setUnsettleOpen(true)} className="text-xs text-amber-600 hover:underline">
                Reset
              </Button>
            )}
          </div>

          {settleOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
              <div className="bg-surface rounded-xl shadow-xl p-6 w-80 space-y-3">
                <h3 className="text-base font-semibold text-fg">Link payment</h3>
                <label className="block text-sm text-fg-muted">Income transaction</label>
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
                    <label className="block text-sm text-fg-muted mb-1">
                      Credit amount <span className="text-fg-faint text-xs">(max ₹{fmt(remaining)})</span>
                    </label>
                    <Input type="number" step="0.01" min="0.01" max={remaining}
                      value={settleAmount} onChange={e => setSettleAmount(e.target.value)} />
                  </div>
                )}
                <div className="flex gap-2">
                  <Button variant="unstyled" onClick={() => { setSettleOpen(false); setSettleTxnId(''); setSettleAmount('') }}
                    className="flex-1 rounded-md border border-border px-3 py-1.5 text-sm text-fg">
                    Cancel
                  </Button>
                  <Button variant="unstyled" onClick={handleSettle} disabled={!settleTxnId || !settleAmount || settlePending}
                    className="flex-1 rounded-md bg-green-600 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50">
                    {settlePending ? 'Saving…' : 'Confirm'}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {forgiveOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
              <div className="bg-surface rounded-xl shadow-xl p-6 w-80 space-y-3">
                <h3 className="text-base font-semibold text-fg">Forgive share</h3>
                {forgiven > 0 && <p className="text-sm text-fg-muted">Currently forgiven: ₹{fmt(forgiven)}</p>}
                <div>
                  <label className="block text-sm text-fg-muted mb-1">
                    Forgiven amount <span className="text-fg-faint text-xs">(max ₹{fmt(total - paid)})</span>
                  </label>
                  <Input type="number" step="0.01" min="0" max={total - paid}
                    value={forgiveAmount} onChange={e => setForgiveAmount(e.target.value)} />
                  <Button variant="unstyled" onClick={() => setForgiveAmount((total - paid).toFixed(2))}
                    className="text-xs text-accent hover:underline mt-1">
                    Set to full remaining
                  </Button>
                </div>
                <div className="flex gap-2">
                  <Button variant="unstyled" onClick={() => { setForgiveOpen(false); setForgiveAmount('') }}
                    className="flex-1 rounded-md border border-border px-3 py-1.5 text-sm text-fg">
                    Cancel
                  </Button>
                  <Button variant="unstyled" onClick={handleForgive} disabled={!forgiveAmount || forgivePending}
                    className="flex-1 rounded-md border border-border bg-surface-3 px-3 py-1.5 text-sm font-medium disabled:opacity-50">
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
