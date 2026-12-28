import { Plus,X } from 'lucide-react'
import Autocomplete from '../../../../ui/components/selection/Autocomplete'
import { DrawerSection } from '../../../../ui/components/overlays/Drawer'
import { TransactionPicker } from '../../../../components/transactions/TransactionPicker'
import type { SplitFormModel } from '../../../../features/splits/useSplitFormController'
import { Button } from '../../../../ui/atoms/Button'
import { Input } from '../../../../ui/atoms/Input'

export function ClassicSplitForm({
  txnMap,
  txnDate,
  txnLabel,
  payeeMap,
  inr,
  n,
  selectedExpenseIds,
  removeExpense,
  isResolving,
  totalExpense,
  pickerOpen,
  setPickerOpen,
  setSelectedExpenseIds,
  alreadySplitExpenseIds,
  excludeMe,
  setExcludeMe,
  myShare,
  setMyShare,
  myShareRemainder,
  shares,
  payeeOptions,
  updateShare,
  handleInlineCreatePayee,
  removeShare,
  payeeRemainder,
  updateSettlements,
  usedIncomeIds,
  payeeError,
  setShares,
  newPayeeShare,
  balanceOk,
  allocated,
  allocatedPct,
  remaining,
  myShareNum,
  submitError,
  notes,
  setNotes,
  onClose,
  handleSubmit,
  canSubmit,
  initialSplit,
  updateSplitPending,
  createSplitPending,
}: SplitFormModel) {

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
          {initialSplit ? (updateSplitPending ? 'Saving…' : 'Save Changes') : (createSplitPending ? 'Creating…' : 'Create Split')}
        </Button>
      </div>
    </div>
  )
}
