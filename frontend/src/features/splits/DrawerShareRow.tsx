import { useState, useEffect } from 'react'
import { ChevronRight } from 'lucide-react'
import { Button } from '../../ui/atoms/Button'
import { Input } from '../../ui/atoms/Input'
import { useSettleShare, useForgiveShare, useUnsettleShare, usePatchShare, type SplitShare, type SplitShareStatus } from '../../api/splits'
import { useTransaction, type Transaction } from '../../api/transactions'
import Autocomplete from '../../components/Autocomplete'
import ConfirmDialog from '../../components/ConfirmDialog'
import { TransactionPicker } from '../../components/TransactionPicker'
import { useToast } from '../../lib/toast'
import { SettlementItem } from './SettlementItem'
import { formatSplitAmount as fmt, shareAmounts } from './splitDisplay'

const STATUS_CLS: Record<SplitShareStatus, string> = {
  pending:  'kk-chip kk-chip-warning',
  settled:  'kk-chip kk-chip-positive',
  forgiven: 'kk-chip kk-chip-neutral',
}

type ActiveAction = 'settle' | 'forgive' | 'edit' | null

export function DrawerShareRow({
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
                  disabled={!settleTxnId || !settleAmount || parseFloat(settleAmount) <= 0 || parseFloat(settleAmount) > remaining || settle.isPending}
                  className="flex-1 rounded-md border border-positive/30 bg-positive/10 py-1.5 text-xs font-medium text-positive-dim disabled:opacity-50"
                >
                  {settle.isPending ? 'Saving…' : 'Confirm'}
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
                  disabled={!forgiveAmount || parseFloat(forgiveAmount) < 0 || parseFloat(forgiveAmount) > (total - paid) || forgive.isPending}
                  className="flex-1 rounded-md border border-border bg-surface-3 py-1.5 text-xs font-medium text-fg-muted disabled:opacity-50"
                >
                  {forgive.isPending ? 'Saving…' : 'Set'}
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
                  disabled={patch.isPending}
                  className="flex-1 rounded-md bg-accent-dim px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50"
                >
                  {patch.isPending ? 'Saving…' : 'Save'}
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
        onConfirm={() => {
          unsettle.mutate(share.id, {
            onSuccess: () => { setUnsettleOpen(false); toast('Share reset.') },
            onError: () => toast('Failed to reset share. Please try again.', 'error'),
          })
        }}
        onCancel={() => setUnsettleOpen(false)}
      />
    </div>
  )
}
