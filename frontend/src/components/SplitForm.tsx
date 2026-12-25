import { Button } from '../ui/atoms/Button'
import { Input } from '../ui/atoms/Input'
import { useMemo, useState } from 'react'
import { useQueries, useQueryClient } from '@tanstack/react-query'
import { Plus, X } from 'lucide-react'
import { DrawerSection } from './Drawer'
import Autocomplete from './Autocomplete'
import {
  useCreateSplit,
  useUpdateSplit,
  useListSplits,
  type Split,
  type SplitShareCreate,
} from '../api/splits'
import { type Transaction } from '../api/transactions'
import { apiGet } from '../lib/api-client'
import { usePayees, useCreatePayee } from '../api/payees'
import { TransactionPicker } from './TransactionPicker'
import { useToast } from '../lib/toast'

// ── Helpers ──────────────────────────────────────────────────────────────────

const EPS = 0.005

function n(v: string | number | null | undefined): number {
  const x = Number(v)
  return Number.isFinite(x) ? x : 0
}

function inr(v: number): string {
  return v.toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })
}

function txnLabel(
  t: { description: string | null; payee_id: string | null },
  payeeMap: Record<string, string>,
): string {
  if (t.description) return t.description
  if (t.payee_id && payeeMap[t.payee_id]) return payeeMap[t.payee_id]
  return 'Transaction'
}

function txnDate(t: Transaction): string {
  return new Date(t.transacted_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })
}

interface PayeeShare {
  key: string
  payeeId: string | null
  amount: string
  /** Errors are only shown once the user has interacted with this card. */
  touched: boolean
  linkOpen: boolean
  settlementIds: string[]
  forgivenAmount: string
}

function newPayeeShare(): PayeeShare {
  return { key: crypto.randomUUID(), payeeId: null, amount: '', touched: false, linkOpen: false, settlementIds: [], forgivenAmount: '' }
}

// ── Component ────────────────────────────────────────────────────────────────

interface Props {
  initialSplit?: Split
  onClose: () => void
  onSuccess?: (splitId: string) => void
}

export function SplitForm({ initialSplit, onClose, onSuccess }: Props) {
  const queryClient = useQueryClient()
  const { data: payees } = usePayees()
  const { data: existingSplits } = useListSplits()
  const createPayee = useCreatePayee()
  const createSplit = useCreateSplit()
  const updateSplit = useUpdateSplit()
  const { toast } = useToast()

  // Picker opens by default when creating (nothing selected yet), collapsed when editing.
  const [pickerOpen, setPickerOpen] = useState(() => !initialSplit)
  const [notes, setNotes] = useState(() => initialSplit?.notes ?? '')
  const [selectedExpenseIds, setSelectedExpenseIds] = useState<string[]>(() => initialSplit?.expense_transaction_ids ?? [])
  const [myShare, setMyShare] = useState(() => {
    if (!initialSplit) return ''
    const own = initialSplit.shares.find(s => s.payee_id === null)
    return own ? own.amount : ''
  })
  // Edit mode with no own share on the split implies the user excluded
  // themselves already; default the checkbox to match.
  const [excludeMe, setExcludeMe] = useState(
    () => !!initialSplit && !initialSplit.shares.some(s => s.payee_id === null),
  )
  const [shares, setShares] = useState<PayeeShare[]>(() => {
    if (!initialSplit) return []
    return initialSplit.shares
      .filter(s => s.payee_id !== null)
      .map(s => ({
        key: crypto.randomUUID(),
        payeeId: s.payee_id,
        amount: s.amount,
        touched: true,
        linkOpen: false,
        settlementIds: s.settlements.map(st => st.transaction_id),
        forgivenAmount: Number(s.forgiven_amount) > 0 ? s.forgiven_amount : '',
      }))
  })
  const [submitError, setSubmitError] = useState('')

  const payeeMap = useMemo(() => {
    const m: Record<string, string> = {}
    for (const p of payees ?? []) m[p.id] = p.name
    return m
  }, [payees])

  const alreadySplitExpenseIds = useMemo(() => {
    const ids: string[] = []
    for (const sp of existingSplits ?? []) {
      if (initialSplit && sp.id === initialSplit.id) continue
      for (const id of sp.expense_transaction_ids ?? []) ids.push(id)
    }
    return ids
  }, [existingSplits, initialSplit])

  const usedIncomeIds = useMemo(() => {
    const s = new Set<string>()
    for (const sp of existingSplits ?? []) {
      if (initialSplit && sp.id === initialSplit.id) continue
      for (const sh of sp.shares)
        for (const st of sh.settlements) s.add(st.transaction_id)
    }
    return s
  }, [existingSplits, initialSplit])

  // ── Transaction resolution ─────────────────────────────────────────────────
  // Resolve every referenced transaction by id. The picker primes the
  // ['transaction', id] cache on select, so these queries usually hit cache;
  // fetching per id also covers pre-selected ids from edit mode. This is the
  // single source of truth — no date-window pool, so transactions picked from
  // "last year" / "all time" search results always resolve correctly.
  const referencedIds = useMemo(
    () => [...new Set([...selectedExpenseIds, ...shares.flatMap(s => s.settlementIds)])],
    [selectedExpenseIds, shares],
  )
  const txnQueries = useQueries({
    queries: referencedIds.map(id => ({
      queryKey: ['transaction', id] as const,
      queryFn: () => apiGet<Transaction>(`/transactions/${id}`),
      staleTime: 5 * 60 * 1000,
    })),
  })
  const txnMap = useMemo(() => {
    const m: Record<string, Transaction> = {}
    for (const q of txnQueries) {
      if (q.data) m[q.data.id] = q.data
    }
    return m
  }, [txnQueries])
  const isResolving = txnQueries.some(q => q.isLoading)

  // ── Derived totals ─────────────────────────────────────────────────────────
  const totalExpense = useMemo(() =>
    selectedExpenseIds.reduce((sum, id) => sum + n(txnMap[id]?.amount), 0)
  , [selectedExpenseIds, txnMap])
  const myShareNum       = excludeMe ? 0 : n(myShare)
  const payeeSharesTotal = shares.reduce((s, p) => s + n(p.amount), 0)
  const allocated        = myShareNum + payeeSharesTotal
  const balance          = allocated - totalExpense

  function settledTotal(p: PayeeShare): number {
    return p.settlementIds.reduce((s, id) => s + n(txnMap[id]?.amount), 0)
  }

  // ── Validation ─────────────────────────────────────────────────────────────
  const payeeError: Record<string, string> = {}
  const seenPayees = new Set<string>()
  for (const p of shares) {
    if (!p.payeeId) {
      payeeError[p.key] = 'Choose a payee for this share.'
    } else if (seenPayees.has(p.payeeId)) {
      payeeError[p.key] = 'This payee already has a share.'
    } else {
      seenPayees.add(p.payeeId)
    }
    if (!payeeError[p.key] && n(p.amount) <= 0)
      payeeError[p.key] = 'Enter a valid amount for this payee.'
    if (!payeeError[p.key] && settledTotal(p) - n(p.amount) > EPS)
      payeeError[p.key] = `Linked payments (₹${inr(settledTotal(p))}) cannot exceed this payee's share (₹${inr(n(p.amount))}).`
    if (!payeeError[p.key] && n(p.forgivenAmount) < 0)
      payeeError[p.key] = 'Forgiven amount cannot be negative.'
    if (!payeeError[p.key] && settledTotal(p) + n(p.forgivenAmount) - n(p.amount) > EPS)
      payeeError[p.key] = `Linked payments + forgiven (₹${inr(settledTotal(p) + n(p.forgivenAmount))}) cannot exceed this payee's share (₹${inr(n(p.amount))}).`
  }

  const errors: string[] = []
  if (selectedExpenseIds.length === 0) errors.push('Select at least one expense transaction.')
  if (myShareNum < 0) errors.push('Your share cannot be negative.')
  if (selectedExpenseIds.length > 0 && Math.abs(balance) > EPS)
    errors.push(`Shares must add up to ₹${inr(totalExpense)}.`)
  errors.push(...Object.values(payeeError))

  const isPending = createSplit.isPending || updateSplit.isPending
  const canSubmit = errors.length === 0 && !isPending && !isResolving

  // ── Mutators ───────────────────────────────────────────────────────────────
  function updateShare(key: string, patch: Partial<PayeeShare>) {
    setShares(prev => prev.map(p => (p.key === key ? { ...p, ...patch } : p)))
  }
  function removeShare(key: string) {
    setShares(prev => prev.filter(p => p.key !== key))
  }
  function updateSettlements(key: string, newIds: string[]) {
    setShares(prev => prev.map(p => {
      if (p.key !== key) return p
      if (p.touched) return { ...p, settlementIds: newIds }
      // Amount owed mirrors the linked payments until the user manually edits it.
      // Read straight from the query cache (not the local txnMap) — the picker
      // primes a just-picked id's cache entry synchronously, before this
      // component's own useQueries has re-run to pick it up.
      const settledSum = newIds.reduce((s, id) => {
        const cached = txnMap[id] ?? queryClient.getQueryData<Transaction>(['transaction', id])
        return s + n(cached?.amount)
      }, 0)
      return { ...p, settlementIds: newIds, amount: settledSum.toFixed(2) }
    }))
  }
  function removeExpense(id: string) {
    setSelectedExpenseIds(prev => prev.filter(x => x !== id))
  }
  function myShareRemainder() {
    setMyShare(Math.max(0, totalExpense - payeeSharesTotal).toFixed(2))
  }
  function payeeRemainder(key: string) {
    const others = shares.filter(p => p.key !== key).reduce((s, p) => s + n(p.amount), 0)
    updateShare(key, { amount: Math.max(0, totalExpense - myShareNum - others).toFixed(2), touched: true })
  }

  async function handleInlineCreatePayee(name: string) {
    try {
      const created = await createPayee.mutateAsync({ name, type: 'person' })
      toast('Payee created.')
      return { id: created.id, label: created.name }
    } catch (err) {
      toast('Failed to create payee. Please try again.', 'error')
      throw err
    }
  }

  async function handleSubmit() {
    setSubmitError('')
    const body: { expense_transaction_ids: string[]; notes?: string; shares: SplitShareCreate[] } = {
      expense_transaction_ids: selectedExpenseIds,
      shares: [],
    }
    if (notes.trim()) body.notes = notes.trim()
    if (myShareNum > 0) body.shares.push({ payee_id: null, amount: myShareNum.toFixed(2) })
    for (const p of shares) {
      body.shares.push({
        payee_id: p.payeeId,
        amount: n(p.amount).toFixed(2),
        ...(p.settlementIds.length > 0 && { settlement_transaction_ids: p.settlementIds }),
        ...(n(p.forgivenAmount) > 0 && { forgiven_amount: n(p.forgivenAmount).toFixed(2) }),
      })
    }
    try {
      if (initialSplit) {
        const updated = await updateSplit.mutateAsync({ splitId: initialSplit.id, body })
        onSuccess?.(updated.id)
        toast('Split updated.')
      } else {
        const created = await createSplit.mutateAsync(body)
        onSuccess?.(created.id)
        toast('Split created.')
      }
      onClose()
    } catch {
      const msg = initialSplit
        ? 'Failed to update split. Please check the details and try again.'
        : 'Failed to create split. Please check the details and try again.'
      setSubmitError(msg)
      toast(msg, 'error')
    }
  }

  const payeeOptions = (payees ?? []).map(p => ({ id: p.id, label: p.name }))
  const allocatedPct = totalExpense > 0 ? Math.min(1, allocated / totalExpense) : 0
  const balanceOk    = Math.abs(balance) <= EPS && selectedExpenseIds.length > 0
  const remaining    = Math.max(0, totalExpense - allocated)

  // Shared row renderer for a resolved (or still loading) transaction.
  function txnRow(id: string, onRemove: () => void, sign: '' | '+' = '') {
    const txn = txnMap[id]
    return (
      <div key={id} className="flex items-center justify-between gap-3 px-3 py-2.5 border-b border-border last:border-0">
        {txn ? (
          <div className="flex min-w-0 flex-1 items-baseline gap-2">
            <span className="shrink-0 text-xs text-fg-muted tabular-nums">{txnDate(txn)}</span>
            <span className="min-w-0 truncate text-sm text-fg">{txnLabel(txn, payeeMap)}</span>
          </div>
        ) : (
          <div className="min-w-0 flex-1">
            <div className="h-3.5 w-36 animate-pulse rounded bg-surface-3" />
          </div>
        )}
        <div className="flex shrink-0 items-center gap-2">
          {txn && (
            <span className={`kk-mono text-sm ${sign === '+' ? 'text-positive-dim' : 'text-fg'}`}>
              {sign}₹{inr(n(txn.amount))}
            </span>
          )}
          <Button variant="unstyled"
            type="button"
            onClick={onRemove}
            className="rounded p-1 text-fg-muted hover:text-negative-dim"
            aria-label={sign === '+' ? 'Unlink payment' : 'Remove expense'}
          >
            <X className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 p-5">
      {/* 1 — Expenses */}
      <DrawerSection label="Expenses">
        {/* Selected expenses — always visible, in both create and edit mode */}
        {selectedExpenseIds.length > 0 && (
          <div className="rounded-lg border border-border bg-surface overflow-hidden">
            {selectedExpenseIds.map(id => txnRow(id, () => removeExpense(id)))}
            <div className="flex items-center justify-between bg-surface-2 px-3 py-2 text-xs">
              <span className="text-fg-muted">Total to split</span>
              <span className="kk-mono font-medium text-fg">
                {isResolving ? '…' : `₹${inr(totalExpense)}`}
              </span>
            </div>
          </div>
        )}

        {!pickerOpen && (
          <Button variant="unstyled"
            type="button"
            onClick={() => setPickerOpen(true)}
            className={`inline-flex items-center gap-1 text-xs text-accent hover:underline ${selectedExpenseIds.length > 0 ? 'mt-2' : ''}`}
          >
            <Plus className="h-3.5 w-3.5" />
            Add expense
          </Button>
        )}

        {pickerOpen && (
          <div className="mt-2 space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-fg-muted">Select expenses</p>
              <Button variant="unstyled"
                type="button"
                onClick={() => setPickerOpen(false)}
                className="text-xs text-fg-muted hover:underline"
              >
                Done
              </Button>
            </div>
            <TransactionPicker
              type="expense"
              multiple
              value={selectedExpenseIds}
              onChange={(ids) => setSelectedExpenseIds(ids as string[])}
              excludeIds={[...alreadySplitExpenseIds, ...selectedExpenseIds]}
            />
          </div>
        )}
      </DrawerSection>

      {/* 2 — Shares */}
      <DrawerSection label="Shares">
        <div className="space-y-3">
          {/* Your share — always first, non-removable */}
          <div className="kk-panel space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-fg-muted">Your share</p>
              <label className="flex cursor-pointer items-center gap-1.5 text-xs text-fg-muted">
                <Input variant="unstyled"
                  type="checkbox"
                  checked={excludeMe}
                  onChange={e => setExcludeMe(e.target.checked)}
                  className="accent-accent"
                />
                I'm not part of this split
              </label>
            </div>
            {!excludeMe && (
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    value={myShare}
                    onChange={e => setMyShare(e.target.value)}
                    placeholder="0.00"
                    aria-label="Your share amount"
                  />
                </div>
                <Button variant="ghost" type="button" onClick={myShareRemainder} className="shrink-0 text-xs">
                  Use remainder
                </Button>
              </div>
            )}
          </div>

          {/* Payee cards */}
          {shares.map(p => (
            <div key={p.key} className="kk-panel space-y-3">
              {/* Payee picker + remove */}
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <Autocomplete
                    options={payeeOptions}
                    value={p.payeeId}
                    onChange={id => updateShare(p.key, { payeeId: id })}
                    placeholder="Select or create payee…"
                    onInlineCreate={handleInlineCreatePayee}
                  />
                </div>
                <Button variant="unstyled"
                  type="button"
                  onClick={() => removeShare(p.key)}
                  className="rounded p-1.5 text-fg-muted hover:bg-surface-3 hover:text-negative-dim shrink-0"
                  aria-label="Remove payee"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              {/* Amount */}
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <label className="mb-1 block text-xs text-fg-muted">Amount owed</label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    value={p.amount}
                    onChange={e => updateShare(p.key, { amount: e.target.value, touched: true })}
                    placeholder="0.00"
                    aria-label="Amount owed"
                  />
                </div>
                <Button variant="ghost" type="button" onClick={() => payeeRemainder(p.key)} className="shrink-0 text-xs">
                  Use remainder
                </Button>
              </div>

              {/* Forgiven amount */}
              <div>
                <label className="mb-1 block text-xs text-fg-muted">Forgiven amount</label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  value={p.forgivenAmount}
                  onChange={e => updateShare(p.key, { forgivenAmount: e.target.value, touched: true })}
                  placeholder="0.00"
                  aria-label="Forgiven amount"
                />
              </div>

              {/* Linked settlements list */}
              {p.settlementIds.length > 0 && (
                <div>
                  <p className="mb-1 text-xs text-fg-muted">Payments received</p>
                  <div className="rounded-lg border border-border bg-surface overflow-hidden">
                    {p.settlementIds.map(id =>
                      txnRow(id, () => updateSettlements(p.key, p.settlementIds.filter(x => x !== id)), '+'),
                    )}
                  </div>
                </div>
              )}

              {/* Link payments toggle */}
              {p.linkOpen ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-fg-muted">Link a payment they made back to you</p>
                    <Button variant="unstyled"
                      type="button"
                      onClick={() => updateShare(p.key, { linkOpen: false })}
                      className="text-xs text-fg-muted hover:underline"
                    >
                      Done
                    </Button>
                  </div>
                  <TransactionPicker
                    type="income"
                    multiple
                    value={p.settlementIds}
                    onChange={(ids) => updateSettlements(p.key, ids as string[])}
                    excludeIds={[
                      ...usedIncomeIds,
                      ...shares.flatMap(s => s.settlementIds),
                    ]}
                  />
                </div>
              ) : (
                <Button variant="unstyled"
                  type="button"
                  onClick={() => updateShare(p.key, { linkOpen: true })}
                  className="text-xs text-positive-dim hover:underline"
                  aria-label="+ Link payments"
                >
                  + Link payments
                </Button>
              )}

              {payeeError[p.key] && p.touched && (
                <p role="alert" className="text-xs text-negative-dim">{payeeError[p.key]}</p>
              )}
            </div>
          ))}
        </div>

        <Button variant="unstyled"
          type="button"
          onClick={() => setShares(prev => [...prev, newPayeeShare()])}
          className="mt-3 inline-flex items-center gap-1 text-sm text-accent hover:underline"
        >
          <Plus className="h-4 w-4" /> Add payee
        </Button>
      </DrawerSection>

      {/* 3 — Balance indicator (only shown once an expense is selected) */}
      {selectedExpenseIds.length > 0 && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-fg-muted">Allocated</span>
            <span className={`kk-mono font-medium ${balanceOk ? 'text-positive-dim' : 'text-negative-dim'}`}>
              ₹{inr(allocated)} / ₹{inr(totalExpense)}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-3">
            <div
              className={`h-full rounded-full transition-all ${
                balanceOk ? 'bg-positive' : allocated > totalExpense ? 'bg-negative' : 'bg-warning'
              }`}
              style={{ width: `${allocatedPct * 100}%` }}
            />
          </div>
          {!balanceOk && !isResolving && (
            <p className="text-xs text-fg-muted">
              {allocated > totalExpense
                ? `Over-allocated by ₹${inr(allocated - totalExpense)}.`
                : `₹${inr(remaining)} left to allocate.`}
            </p>
          )}
          <div className="flex items-center justify-between text-xs">
            <span className="text-fg-muted">Your net expense</span>
            <span className="kk-mono font-medium text-negative-dim">₹{inr(myShareNum)}</span>
          </div>
        </div>
      )}

      {submitError && <p role="alert" className="text-sm text-negative-dim">{submitError}</p>}

      {/* 4 — Notes */}
      <DrawerSection label="Notes">
        <Input
          type="text"
          value={notes}
          onChange={e => setNotes(e.target.value)}
          placeholder="e.g. Goa trip dinner, May 28"
          aria-label="Notes"
        />
      </DrawerSection>

      {/* 5 — CTA */}
      <div className="flex gap-3 pt-2">
        <Button variant="ghost" type="button" onClick={onClose} className="flex-1 justify-center">
          Cancel
        </Button>
        <Button variant="unstyled"
          type="button"
          onClick={handleSubmit}
          disabled={!canSubmit}
          className="flex-1 rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent/90 disabled:opacity-50"
        >
          {initialSplit ? (updateSplit.isPending ? 'Saving…' : 'Save Changes') : (createSplit.isPending ? 'Creating…' : 'Create Split')}
        </Button>
      </div>
    </div>
  )
}
