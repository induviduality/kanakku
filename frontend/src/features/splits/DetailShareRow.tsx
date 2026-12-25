import { useState } from 'react'
import { Pencil } from 'lucide-react'
import { Button } from '../../ui/atoms/Button'
import { Input } from '../../ui/atoms/Input'
import { Select } from '../../ui/atoms/Select'
import { useSettleShare, useForgiveShare, useUnsettleShare, usePatchShare, type SplitShare, type SplitShareStatus } from '../../api/splits'
import type { Transaction } from '../../api/transactions'
import Autocomplete from '../../components/Autocomplete'
import ConfirmDialog from '../../components/ConfirmDialog'
import { useToast } from '../../lib/toast'
import { SettlementItem } from './SettlementItem'
import { formatSplitAmount as fmt, shareAmounts } from './splitDisplay'

const STATUS_BADGES: Record<SplitShareStatus, string> = {
  pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
  settled: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  forgiven: 'bg-surface-3 text-fg-muted',
}

function EditShareForm({
  share,
  splitId,
  payeeOptions,
  onCreatePayee,
  onDone,
}: {
  share: SplitShare
  splitId: string
  payeeOptions: Array<{ id: string; label: string }>
  onCreatePayee: (name: string) => Promise<{ id: string; label: string }>
  onDone: () => void
}) {
  const patch = usePatchShare(splitId)
  const { toast } = useToast()
  const [payeeId, setPayeeId] = useState<string | null>(share.payee_id ?? null)
  const [amount, setAmount] = useState(share.amount)
  const [error, setError] = useState('')

  async function handleSave() {
    setError('')
    if (!amount || Number(amount) <= 0) { setError('Amount must be positive'); return }
    try {
      await patch.mutateAsync({ shareId: share.id, patch: { amount, payee_id: payeeId ?? null } })
      onDone()
      toast('Share updated.')
    } catch {
      setError('Save failed. Check that payee is not already on another share.')
      toast('Failed to update share. Please try again.', 'error')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-surface rounded-xl shadow-xl p-6 w-80 space-y-3">
        <h3 className="text-base font-semibold text-fg">Edit share</h3>
        <div>
          <label className="block text-sm text-fg-muted mb-1">Payee</label>
          <Autocomplete
            options={payeeOptions}
            value={payeeId}
            onChange={setPayeeId}
            placeholder="Search or create payee…"
            onInlineCreate={onCreatePayee}
          />
        </div>
        <div>
          <label className="block text-sm text-fg-muted mb-1">Amount (₹)</label>
          <Input
            type="number" step="0.01" min="0.01"
            value={amount}
            onChange={e => setAmount(e.target.value)}
          />
        </div>
        {error && <p className="text-xs text-negative-dim">{error}</p>}
        <div className="flex gap-2">
          <Button variant="unstyled" onClick={onDone}
            className="flex-1 rounded-md border border-border px-3 py-1.5 text-sm text-fg">
            Cancel
          </Button>
          <Button variant="unstyled" onClick={handleSave} disabled={patch.isPending}
            className="flex-1 rounded-md bg-accent-dim px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50">
            {patch.isPending ? 'Saving…' : 'Save'}
          </Button>
        </div>
      </div>
    </div>
  )
}

export function DetailShareRow({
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
                  <Button variant="unstyled" onClick={handleSettle} disabled={!settleTxnId || !settleAmount || settle.isPending}
                    className="flex-1 rounded-md bg-green-600 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50">
                    {settle.isPending ? 'Saving…' : 'Confirm'}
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
                  <Button variant="unstyled" onClick={handleForgive} disabled={!forgiveAmount || forgive.isPending}
                    className="flex-1 rounded-md border border-border bg-surface-3 px-3 py-1.5 text-sm font-medium disabled:opacity-50">
                    {forgive.isPending ? 'Saving…' : 'Set forgiven'}
                  </Button>
                </div>
              </div>
            </div>
          )}

          <ConfirmDialog
            open={unsettleOpen}
            title="Reset share"
            description="Remove all linked payments and forgiveness for this share."
            onConfirm={() => {
              unsettle.mutate(share.id, {
                onSuccess: () => { setUnsettleOpen(false); toast('Share reset.') },
                onError: () => toast('Failed to reset share. Please try again.', 'error'),
              })
            }}
            onCancel={() => setUnsettleOpen(false)}
          />
        </td>
      </tr>
    </>
  )
}
