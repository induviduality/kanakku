import { Badge, type BadgeTone } from '../../ui/atoms/Badge'
import { useDrawerShareRowController } from '../../features/splits/useDrawerShareRowController'
import { ChevronRight } from 'lucide-react'
import type { SplitShareStatus } from '../../api/splits'
import Autocomplete from '../../ui/components/selection/Autocomplete'
import ConfirmDialog from '../../ui/components/overlays/ConfirmDialog'
import { TransactionPicker } from '../transactions/TransactionPicker'
import { SettlementItem } from './SettlementItem'
import { formatSplitAmount as fmt } from '../../features/splits/splitDisplay'
import type { DrawerShareRowModel } from '../../features/splits/useDrawerShareRowController'
import { Button } from '../../ui/atoms/Button'
import { Input } from '../../ui/atoms/Input'

export function DrawerShareRow(props: Parameters<typeof useDrawerShareRowController>[0]) {
  const model = useDrawerShareRowController(props)

  return <DrawerShareRowContent {...model} />
}

const STATUS_TONE: Record<SplitShareStatus, BadgeTone> = {
  pending:  'warning',
  settled:  'positive',
  forgiven: 'neutral',
}

function DrawerShareRowContent({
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
    <div className="drawer-share-row-content">
      {/* Collapsed header — always visible */}
      <Button variant="unstyled"
        type="button"
        onClick={onToggle}
        className="drawer-share-row-action"
      >
        <p className="row-title">{payeeName}</p>
        <div className="drawer-share-row-row">
          <span className="numeric-text faint-caption">₹{fmt(share.amount)}</span>
          {!isOwnShare && <Badge tone={STATUS_TONE[share.status]}>{share.status}</Badge>}
          <ChevronRight className={`drawer-share-row-text ${isExpanded ? "drawer-share-row-content-active" : ""}`} />
        </div>
      </Button>

      {/* Expanded content */}
      {isExpanded && (
        <div className="drawer-share-row-stack">
          {/* Activity summary */}
          {hasActivity && (
            <p className="muted-caption">
              {paid > 0 && `Paid ₹${fmt(paid)}`}
              {paid > 0 && forgiven > 0 && ' · '}
              {forgiven > 0 && `Forgiven ₹${fmt(forgiven)}`}
              {!isResolved && ` · Remaining ₹${fmt(remaining)}`}
            </p>
          )}

          {/* Settlement list */}
          {share.settlements.length > 0 && (
            <div className="drawer-share-row-panel">
              {share.settlements.map(s => (
                <SettlementItem key={s.id} s={s} txnMap={txnMap} splitId={splitId} shareId={share.id} onViewTxn={onViewTxn} />
              ))}
            </div>
          )}

          {/* Action row — separated by · */}
          <div className="drawer-share-row-row-centered-small">
            {!isOwnShare && !isResolved && (
              <>
                <Button variant="unstyled"
                  onClick={() => activateAction('settle')}
                  className="drawer-share-row-record-payment"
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
                  className="drawer-share-row-forgive"
                >
                  Forgive
                </Button>
                <span aria-hidden>·</span>
              </>
            )}
            <Button variant="unstyled" onClick={() => activateAction('edit')} className="drawer-share-row-forgive">
              Edit
            </Button>
            {hasActivity && (
              <>
                <span aria-hidden>·</span>
                <Button variant="unstyled" onClick={() => setUnsettleOpen(true)} className="drawer-share-row-reset">
                  Reset
                </Button>
              </>
            )}
          </div>

          {/* Settle form */}
          {activeAction === 'settle' && (
            <div className="drawer-share-row-stack-bordered-surface">
              <p className="drawer-share-row-caption">Link settlement</p>
              <TransactionPicker
                type="income"
                value={settleTxnId}
                onChange={(id) => setSettleTxnId(id as string)}
              />
              {settleTxnId && (
                <div>
                  <label htmlFor="settle-amount-input" className="drawer-share-row-amount-to-credit">
                    Amount to credit <span className="faint-text">(max ₹{fmt(remaining)})</span>
                  </label>
                  <Input
                    id="settle-amount-input"
                    type="number" step="0.01" min="0.01" max={remaining}
                    value={settleAmount} onChange={e => setSettleAmount(e.target.value)}
                    aria-label="Amount to credit"
                    className="body-text"
                  />
                </div>
              )}
              {settleError && <p className="danger-caption">{settleError}</p>}
              <div className="inline-actions">
                <Button variant="ghost" onClick={() => setActiveAction(null)} className="drawer-share-row-cancel">Cancel</Button>
                <Button variant="unstyled"
                  onClick={handleSettle}
                  disabled={!settleTxnId || !settleAmount || parseFloat(settleAmount) <= 0 || parseFloat(settleAmount) > remaining || settlePending}
                  className="drawer-share-row-action-positive-bordered-small"
                >
                  {settlePending ? 'Saving…' : 'Confirm'}
                </Button>
              </div>
            </div>
          )}

          {/* Forgive form */}
          {activeAction === 'forgive' && (
            <div className="drawer-share-row-stack-bordered-surface">
              <p className="drawer-share-row-caption">
                Forgive amount
                {forgiven > 0 && <span className="drawer-share-row-text-muted">(currently ₹{fmt(forgiven)})</span>}
              </p>
              <div className="drawer-share-row-row-centered">
                <Input
                  type="number" step="0.01" min="0" max={total - paid}
                  value={forgiveAmount} onChange={e => setForgiveAmount(e.target.value)}
                  aria-label="Forgive amount"
                  className="drawer-share-row-forgive-amount"
                />
                <Button variant="unstyled"
                  onClick={() => setForgiveAmount((total - paid).toFixed(2))}
                  className="drawer-share-row-all-remaining"
                >
                  All remaining
                </Button>
              </div>
              {forgiveError && <p className="danger-caption">{forgiveError}</p>}
              <div className="inline-actions">
                <Button variant="ghost" onClick={() => setActiveAction(null)} className="drawer-share-row-cancel">Cancel</Button>
                <Button variant="unstyled"
                  onClick={handleForgive}
                  disabled={!forgiveAmount || parseFloat(forgiveAmount) < 0 || parseFloat(forgiveAmount) > (total - paid) || forgivePending}
                  className="drawer-share-row-action-bordered-surface-small"
                >
                  {forgivePending ? 'Saving…' : 'Set'}
                </Button>
              </div>
            </div>
          )}

          {/* Edit form */}
          {activeAction === 'edit' && (
            <div className="drawer-share-settlement-form">
              <p className="drawer-share-row-caption">Edit share</p>
              {!isOwnShare && (
                <div>
                  <label className="drawer-share-row-amount-to-credit">Payee</label>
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
                <label className="drawer-share-row-amount-to-credit">Amount (₹)</label>
                <Input
                  type="number" step="0.01" min="0.01"
                  value={editAmount} onChange={e => setEditAmount(e.target.value)}
                  className="body-text"
                />
              </div>
              {editError && <p className="danger-caption">{editError}</p>}
              <div className="inline-actions">
                <Button variant="ghost" onClick={() => setActiveAction(null)} className="drawer-share-row-cancel-small">Cancel</Button>
                <Button variant="unstyled"
                  onClick={handleEdit}
                  disabled={patchPending}
                  className="drawer-share-row-action-small"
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
