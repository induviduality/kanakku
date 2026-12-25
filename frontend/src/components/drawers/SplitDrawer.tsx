import { Button } from '../../ui/atoms/Button'
import { Input } from '../../ui/atoms/Input'
import { useEffect, useState, useMemo } from 'react'
import { useQueries } from '@tanstack/react-query'
import { ChevronRight, Trash2, Edit } from 'lucide-react'
import { Drawer, DrawerSection } from '../Drawer'
import {
  useGetSplit,
  useSettleShare,
  useForgiveShare,
  useUnsettleShare,
  useUnlinkSettlement,
  useDeleteSplit,
  usePatchShare,
  type SplitShare,
  type SplitShareSettlement,
  type SplitShareStatus,
} from '../../api/splits'
import { useTransaction, type Transaction } from '../../api/transactions'
import { apiGet } from '../../lib/api-client'
import { usePayees, useCreatePayee } from '../../api/payees'
import Autocomplete from '../Autocomplete'
import ConfirmDialog from '../ConfirmDialog'
import { TransactionPicker } from '../TransactionPicker'
import { SplitForm } from '../SplitForm'
import { TransactionDrawer } from './TransactionDrawer'
import { useToast } from '../../lib/toast'

const STATUS_CLS: Record<SplitShareStatus, string> = {
  pending:  'kk-chip kk-chip-warning',
  settled:  'kk-chip kk-chip-positive',
  forgiven: 'kk-chip kk-chip-neutral',
}

function fmt(amount: string | number) {
  return parseFloat(String(amount)).toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })
}

// ── SettlementRow ─────────────────────────────────────────────────────────────

function SettlementRow({
  s, txnMap, splitId, shareId, onViewTxn,
}: {
  s: SplitShareSettlement
  txnMap: Record<string, Transaction>
  splitId: string
  shareId: string
  onViewTxn: (txn: Transaction) => void
}) {
  const unlink = useUnlinkSettlement(splitId)
  const { toast } = useToast()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const txn    = txnMap[s.transaction_id]
  const label  = txn?.description ?? `Payment ${s.transaction_id.slice(0, 8)}…`
  const date   = new Date(txn?.transacted_at ?? s.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })

  return (
    <div className="flex items-center justify-between gap-2 py-1.5 border-b border-border last:border-0">
      <Button variant="unstyled"
        type="button"
        onClick={() => txn && onViewTxn(txn)}
        disabled={!txn}
        className="min-w-0 flex-1 text-left disabled:cursor-default"
      >
        <p className="text-xs text-fg truncate hover:underline">{label}</p>
        <p className="text-xs text-fg-faint kk-mono">₹{fmt(s.amount)} · {date}</p>
      </Button>
      <Button variant="unstyled"
        onClick={() => setConfirmOpen(true)}
        disabled={unlink.isPending}
        title="Unlink this payment"
        className="text-xs text-negative-dim hover:underline disabled:opacity-40 shrink-0"
      >
        ×
      </Button>

      <ConfirmDialog
        open={confirmOpen}
        title="Unlink payment"
        description="Remove this linked payment from the share? The transaction itself will not be deleted."
        confirmLabel="Unlink"
        isDestructive
        onConfirm={() => {
          unlink.mutate(
            { shareId, settlementId: s.id },
            {
              onSuccess: () => { setConfirmOpen(false); toast('Payment unlinked.') },
              onError: () => toast('Failed to unlink payment. Please try again.', 'error'),
            },
          )
        }}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  )
}

// ── ShareRow ──────────────────────────────────────────────────────────────────

type ActiveAction = 'settle' | 'forgive' | 'edit' | null

function ShareRow({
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

  const paid       = parseFloat(share.paid_amount)
  const forgiven   = parseFloat(share.forgiven_amount)
  const total      = parseFloat(share.amount)
  const remaining  = Math.max(0, total - paid - forgiven)
  const isResolved = remaining <= 0
  const hasActivity = paid > 0 || forgiven > 0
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
                <SettlementRow key={s.id} s={s} txnMap={txnMap} splitId={splitId} shareId={share.id} onViewTxn={onViewTxn} />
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

// ── SplitDrawer ───────────────────────────────────────────────────────────────

interface Props {
  splitId: string | null
  onClose: () => void
}

export function SplitDrawer({ splitId, onClose }: Props) {
  const [deleteOpen, setDeleteOpen]       = useState(false)
  const [detailsOpen, setDetailsOpen]     = useState(false)
  const [expandedShareId, setExpandedShareId] = useState<string | null>(null)
  const [isEditing, setIsEditing]         = useState(false)
  const [viewTxn, setViewTxn]             = useState<Transaction | null>(null)

  const { data: split, isLoading } = useGetSplit(splitId)
  const { data: payeesRaw = [] }   = usePayees()
  const deleteSplit                = useDeleteSplit()
  const createPayeeMutation        = useCreatePayee()
  const { toast } = useToast()

  // Reset drawer state when splitId changes
  useEffect(() => {
    setDeleteOpen(false)
    setDetailsOpen(false)
    setExpandedShareId(null)
    setIsEditing(false)
  }, [splitId])

  const payeeMap = useMemo(() => {
    const m: Record<string, string> = {}
    for (const p of payeesRaw) m[p.id] = p.name
    return m
  }, [payeesRaw])

  const payeeOptions = useMemo(() => 
    payeesRaw.map(p => ({ id: p.id, label: p.name }))
  , [payeesRaw])

  // Collect settlement transaction IDs from the loaded split
  const settlementTxnIds = useMemo(() => {
    if (!split) return []
    return [...new Set(split.shares.flatMap(s => s.settlements.map(st => st.transaction_id)))]
  }, [split])

  // Fetch each settlement transaction individually so we always get the description
  const settlementTxnQueries = useQueries({
    queries: settlementTxnIds.map(id => ({
      queryKey: ['transaction', id] as const,
      queryFn: () => apiGet<Transaction>(`/transactions/${id}`),
      staleTime: 5 * 60 * 1000,
    })),
  })

  const txnMap = useMemo(() => {
    const m: Record<string, Transaction> = {}
    for (const q of settlementTxnQueries) {
      if (q.data) m[q.data.id] = q.data
    }
    return m
  }, [settlementTxnQueries])

  const ownShare = split?.shares.find(s => s.payee_id === null)
  const payeeShares = split?.shares.filter(s => s.payee_id !== null) || []
  const netExpense = (
    parseFloat(ownShare?.amount ?? '0') +
    payeeShares.reduce((sum, s) => sum + parseFloat(s.forgiven_amount), 0)
  )

  const totalAmount = split?.shares.reduce((sum, s) => sum + parseFloat(s.amount), 0) ?? 0

  function sharePayeeName(share: SplitShare): string {
    if (share.payee_id === null) return 'Your share'
    return payeeMap[share.payee_id] ?? share.payee_id.slice(0, 8)
  }

  function toggleShare(shareId: string) {
    setExpandedShareId(prev => prev === shareId ? null : shareId)
  }

  async function handleCreatePayee(name: string) {
    try {
      const p = await createPayeeMutation.mutateAsync({ name, type: 'merchant' })
      toast('Payee created.')
      return { id: p.id, label: p.name }
    } catch (err) {
      toast('Failed to create payee. Please try again.', 'error')
      throw err
    }
  }

  return (
    <Drawer
      open={!!splitId}
      onClose={onClose}
      title={isEditing ? 'Edit Split' : (split?.notes ?? 'Split expense')}
      headerAction={
        <div className="flex items-center gap-1">
          {split && !isEditing && (
            <Button variant="unstyled"
              onClick={() => setIsEditing(true)}
              className="rounded p-1.5 text-fg-muted transition-colors hover:bg-surface-2 hover:text-accent"
              title="Edit split"
            >
              <Edit className="h-4 w-4" />
            </Button>
          )}
          <Button variant="unstyled"
            onClick={() => setDeleteOpen(true)}
            className="rounded p-1.5 text-fg-muted transition-colors hover:bg-surface-2 hover:text-negative-dim"
            title="Delete split"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      }
    >
      {isLoading ? (
        <div className="space-y-3 p-5">
          {[0, 1, 2].map(i => (
            <div key={i} className="h-14 animate-pulse rounded-lg bg-surface-2" />
          ))}
        </div>
      ) : split ? (
        isEditing ? (
          <SplitForm
            initialSplit={split}
            onClose={() => setIsEditing(false)}
            onSuccess={() => setIsEditing(false)}
          />
        ) : (
          <div className="space-y-6 p-5">
            {/* Summary panel */}
            <div className="kk-panel space-y-2">
              <div className="flex justify-between">
                <span className="text-xs text-fg-muted">Total expense</span>
                <span className="text-sm font-semibold text-fg kk-mono">₹{fmt(totalAmount)}</span>
              </div>
              <hr className="kk-divider" />
              <div className="flex justify-between">
                <span className="text-xs text-fg-muted">Your net expense</span>
                <span className="text-sm font-semibold text-negative-dim kk-mono">₹{fmt(netExpense)}</span>
              </div>
            </div>

            {/* Shares */}
            <DrawerSection label="Shares">
              <div className="kk-panel">
                {split.shares.map(share => (
                  <ShareRow
                    key={share.id}
                    share={share}
                    splitId={split.id}
                    payeeName={sharePayeeName(share)}
                    payeeOptions={payeeOptions}
                    onCreatePayee={handleCreatePayee}
                    txnMap={txnMap}
                    onViewTxn={setViewTxn}
                    isExpanded={expandedShareId === share.id}
                    onToggle={() => toggleShare(share.id)}
                  />
                ))}
              </div>
            </DrawerSection>

            {/* Notes (only if present — it doubles as the drawer title too) */}
            {split.notes && (
              <DrawerSection label="Notes">
                <p className="text-sm text-fg-dim">{split.notes}</p>
              </DrawerSection>
            )}

            {/* Metadata accordion */}
            <div className="border-t border-border pt-3">
              <Button variant="unstyled"
                onClick={() => setDetailsOpen(v => !v)}
                className="flex w-full items-center justify-between text-xs text-fg-muted hover:text-fg transition-colors"
              >
                <span>Details</span>
                <ChevronRight className={`w-3.5 h-3.5 transition-transform ${detailsOpen ? 'rotate-90' : ''}`} />
              </Button>
              {detailsOpen && (
                <div className="mt-2 space-y-1">
                  {split.expense_transaction_ids.map(id => (
                    <p key={id} className="text-xs text-fg-muted kk-mono">Expense: {id.slice(0, 16)}…</p>
                  ))}
                  <p className="text-xs text-fg-muted kk-mono">ID: {split.id.slice(0, 16)}…</p>
                  <p className="text-xs text-fg-muted">
                    Created {new Date(split.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </p>
                </div>
              )}
            </div>
          </div>
        )
      ) : (
        <p className="p-5 text-sm text-negative-dim">Split not found.</p>
      )}

      <ConfirmDialog
        open={deleteOpen}
        title="Delete split"
        description="Remove this split? The linked transactions will not be deleted — only the split linkage is removed."
        confirmLabel="Delete"
        isDestructive
        onConfirm={() => {
          if (!splitId) return
          deleteSplit.mutate(splitId, {
            onSuccess: () => { setDeleteOpen(false); onClose(); toast('Split deleted.') },
            onError: () => toast('Failed to delete split. Please try again.', 'error'),
          })
        }}
        onCancel={() => setDeleteOpen(false)}
      />

      <TransactionDrawer
        transaction={viewTxn}
        onClose={() => setViewTxn(null)}
      />
    </Drawer>
  )
}
