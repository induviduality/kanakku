import { ChevronRight } from 'lucide-react'
import type { SplitShareStatus } from '../../../../api/splits'
import Autocomplete from '../../../../ui/components/selection/Autocomplete'
import ConfirmDialog from '../../../../ui/components/overlays/ConfirmDialog'
import { TransactionPicker } from '../../../../components/transactions/TransactionPicker'
import { SettlementItem } from '../../../../features/splits/SettlementItem'
import { formatSplitAmount as fmt } from '../../../../features/splits/splitDisplay'
import type { DrawerShareRowModel } from '../../../../features/splits/useDrawerShareRowController'
import { Button } from '../../../../ui/atoms/Button'
import { Input } from '../../../../ui/atoms/Input'

const STATUS_CLS: Record<SplitShareStatus, string> = {
  pending:  'kk-chip kk-chip-warning',
  settled:  'kk-chip kk-chip-positive',
  forgiven: 'kk-chip kk-chip-neutral',
}

export function ClassicDrawerShareRow({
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
  settlePending,
  total,
  forgiveAmount,
  setForgiveAmount,
  forgiveError,
  handleForgive,
  forgivePending,
  payeeOptions,
  editPayeeId,
  setEditPayeeId,
  onCreatePayee,
  editAmount,
  setEditAmount,
  editError,
  handleEdit,
  patchPending,
  unsettleOpen,
}: DrawerShareRowModel) {

  return (
    <div className="border-b border-border last:border-0">
      {/* Collapsed header — always visible */}
      <Button variant="unstyled"
        type="button"
        onClick={onToggle}
        className="w-full flex items-center justify-between gap-3 py-3 text-left"
      >
        <p className="text-sm font-medium text-fg truncate">{payeeName}</p>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs text-fg-faint kk-mono">₹{fmt(share.amount)}</span>
          {!isOwnShare && <span className={STATUS_CLS[share.status]}>{share.status}</span>}
          <ChevronRight className={`w-4 h-4 text-fg-faint transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
        </div>
      </Button>

      {/* Expanded content */}
      {isExpanded && (
        <div className="pb-3 space-y-3 px-0.5">
          {/* Activity summary */}
          {hasActivity && (
            <p className="text-xs text-fg-muted">
              {paid > 0 && `Paid ₹${fmt(paid)}`}
              {paid > 0 && forgiven > 0 && ' · '}
              {forgiven > 0 && `Forgiven ₹${fmt(forgiven)}`}
              {!isResolved && ` · Remaining ₹${fmt(remaining)}`}
            </p>
          )}

          {/* Settlement list */}
          {share.settlements.length > 0 && (
            <div className="rounded-md border border-border bg-surface-2 px-3 py-1">
              {share.settlements.map(s => (
                <SettlementItem key={s.id} s={s} txnMap={txnMap} splitId={splitId} shareId={share.id} onViewTxn={onViewTxn} />
              ))}
            </div>
          )}

          {/* Action row — separated by · */}
          <div className="flex items-center flex-wrap gap-x-1 gap-y-1 text-xs text-fg-muted">
            {!isOwnShare && !isResolved && (
              <>
                <Button variant="unstyled"
                  onClick={() => activateAction('settle')}
                  className="text-positive-dim hover:underline"
                >
                  Record payment
                </Button>
                <span aria-hidden>·</span>
              </>
            )}
            {!isOwnShare && (
              <>
                <Button variant="unstyled"
                  onClick={() => activateAction('forgive')}
                  className="hover:underline"
                >
                  Forgive
                </Button>
                <span aria-hidden>·</span>
              </>
            )}
            <Button variant="unstyled" onClick={() => activateAction('edit')} className="hover:underline">
              Edit
            </Button>
            {hasActivity && (
              <>
                <span aria-hidden>·</span>
                <Button variant="unstyled" onClick={() => setUnsettleOpen(true)} className="text-negative-dim hover:underline">
                  Reset
                </Button>
              </>
            )}
          </div>

          {/* Settle form */}
          {activeAction === 'settle' && (
            <div className="rounded-lg border border-border bg-surface-2 p-3 space-y-2">
              <p className="text-xs font-medium text-fg-muted">Link settlement</p>
              <TransactionPicker
                type="income"
                value={settleTxnId}
                onChange={(id) => setSettleTxnId(id as string)}
              />
              {settleTxnId && (
                <div>
                  <label htmlFor="settle-amount-input" className="text-xs text-fg-muted block mb-1">
                    Amount to credit <span className="text-fg-faint">(max ₹{fmt(remaining)})</span>
                  </label>
                  <Input
                    id="settle-amount-input"
                    type="number" step="0.01" min="0.01" max={remaining}
                    value={settleAmount} onChange={e => setSettleAmount(e.target.value)}
                    aria-label="Amount to credit"
                    className="text-sm"
                  />
                </div>
              )}
              {settleError && <p className="text-xs text-negative-dim">{settleError}</p>}
              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => setActiveAction(null)} className="flex-1 justify-center">Cancel</Button>
                <Button variant="unstyled"
                  onClick={handleSettle}
                  disabled={!settleTxnId || !settleAmount || parseFloat(settleAmount) <= 0 || parseFloat(settleAmount) > remaining || settlePending}
                  className="flex-1 rounded-md border border-positive/30 bg-positive/10 py-1.5 text-xs font-medium text-positive-dim disabled:opacity-50"
                >
                  {settlePending ? 'Saving…' : 'Confirm'}
                </Button>
              </div>
            </div>
          )}

          {/* Forgive form */}
          {activeAction === 'forgive' && (
            <div className="rounded-lg border border-border bg-surface-2 p-3 space-y-2">
              <p className="text-xs font-medium text-fg-muted">
                Forgive amount
                {forgiven > 0 && <span className="text-fg-faint ml-1">(currently ₹{fmt(forgiven)})</span>}
              </p>
              <div className="flex gap-2 items-center">
                <Input
                  type="number" step="0.01" min="0" max={total - paid}
                  value={forgiveAmount} onChange={e => setForgiveAmount(e.target.value)}
                  aria-label="Forgive amount"
                  className="text-sm flex-1"
                />
                <Button variant="unstyled"
                  onClick={() => setForgiveAmount((total - paid).toFixed(2))}
                  className="text-xs text-accent hover:underline whitespace-nowrap"
                >
                  All remaining
                </Button>
              </div>
              {forgiveError && <p className="text-xs text-negative-dim">{forgiveError}</p>}
              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => setActiveAction(null)} className="flex-1 justify-center">Cancel</Button>
                <Button variant="unstyled"
                  onClick={handleForgive}
                  disabled={!forgiveAmount || parseFloat(forgiveAmount) < 0 || parseFloat(forgiveAmount) > (total - paid) || forgivePending}
                  className="flex-1 rounded-md border border-border bg-surface-3 py-1.5 text-xs font-medium text-fg-muted disabled:opacity-50"
                >
                  {forgivePending ? 'Saving…' : 'Set'}
                </Button>
              </div>
            </div>
          )}

          {/* Edit form */}
          {activeAction === 'edit' && (
            <div className="rounded-lg border border-accent/30 bg-surface-2 p-3 space-y-2">
              <p className="text-xs font-medium text-fg-muted">Edit share</p>
              {!isOwnShare && (
                <div>
                  <label className="text-xs text-fg-muted block mb-1">Payee</label>
                  <Autocomplete
                    options={payeeOptions}
                    value={editPayeeId}
                    onChange={setEditPayeeId}
                    placeholder="Search or create payee…"
                    onInlineCreate={onCreatePayee}
                  />
                </div>
              )}
              <div>
                <label className="text-xs text-fg-muted block mb-1">Amount (₹)</label>
                <Input
                  type="number" step="0.01" min="0.01"
                  value={editAmount} onChange={e => setEditAmount(e.target.value)}
                  className="text-sm"
                />
              </div>
              {editError && <p className="text-xs text-negative-dim">{editError}</p>}
              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => setActiveAction(null)} className="flex-1 justify-center text-xs">Cancel</Button>
                <Button variant="unstyled"
                  onClick={handleEdit}
                  disabled={patchPending}
                  className="flex-1 rounded-md bg-accent-dim px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50"
                >
                  {patchPending ? 'Saving…' : 'Save'}
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={unsettleOpen}
        title="Reset share"
        description="This will remove all linked payments and forgiveness for this share."
        onConfirm={confirmReset}
        onCancel={() => setUnsettleOpen(false)}
      />
    </div>
  )
}
