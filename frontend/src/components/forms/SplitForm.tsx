import { Card } from '../../ui/components/Card'
import { useSplitFormController } from '../../features/splits/useSplitFormController'
import { Plus, X } from 'lucide-react'
import Autocomplete from '../../ui/components/selection/Autocomplete'
import { DrawerSection } from '../../ui/components/overlays/Drawer'
import { TransactionPicker } from '../transactions/TransactionPicker'
import type { SplitFormModel } from '../../features/splits/useSplitFormController'
import { Button } from '../../ui/atoms/Button'
import { Input } from '../../ui/atoms/Input'

export function SplitForm(props: Parameters<typeof useSplitFormController>[0]) {
  const model = useSplitFormController(props)

  return <SplitFormContent {...model} />
}

function SplitFormContent({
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
      <div key={id} className="txn-row-heading-row">
        {txn ? (
          <div className="txn-row-row">
            <span className="txn-row-caption">{txnDate(txn)}</span>
            <span className="txn-row-text">{txnLabel(txn, payeeMap)}</span>
          </div>
        ) : (
          <div className="row-content">
            <div className="txn-row-loading" />
          </div>
        )}
        <div className="txn-row-row-centered-fixed">
          {txn && (
            <span className={`numeric-text body-text ${sign === '+' ? "txn-row-text-active" : "txn-row-text-inactive"}`}>
              {sign}₹{inr(n(txn.amount))}
            </span>
          )}
          <Button variant="unstyled"
            type="button"
            onClick={onRemove}
            className="txn-row-action"
            aria-label={sign === '+' ? 'Unlink payment' : 'Remove expense'}
          >
            <X className="txn-row-icon" />
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="drawer-content">
      {/* 1 — Expenses */}
      <DrawerSection label="Expenses">
        {/* Selected expenses — always visible, in both create and edit mode */}
        {selectedExpenseIds.length > 0 && (
          <div className="selection-panel">
            {selectedExpenseIds.map(id => txnRow(id, () => removeExpense(id)))}
            <div className="split-form-heading-row">
              <span className="split-form-text">Total to split</span>
              <span className="numeric-text content-title">
                {isResolving ? '…' : `₹${inr(totalExpense)}`}
              </span>
            </div>
          </div>
        )}

        {!pickerOpen && (
          <Button variant="unstyled"
            type="button"
            onClick={() => setPickerOpen(true)}
            className={`split-form-add-expense ${selectedExpenseIds.length > 0 ? "split-form-add-expense-active" : ""}`}
          >
            <Plus className="split-form-icon" />
            Add expense
          </Button>
        )}

        {pickerOpen && (
          <div className="split-form-stack">
            <div className="content-heading-row">
              <p className="split-form-caption">Select expenses</p>
              <Button variant="unstyled"
                type="button"
                onClick={() => setPickerOpen(false)}
                className="split-form-done"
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
        <div className="content-stack">
          {/* Your share — always first, non-removable */}
          <Card className="compact-stack">
            <div className="content-heading-row">
              <p className="split-form-caption">Your share</p>
              <label className="split-form-not-part-of-this">
                <Input variant="unstyled"
                  type="checkbox"
                  checked={excludeMe}
                  onChange={e => setExcludeMe(e.target.checked)}
                  className="split-form-field"
                />
                I'm not part of this split
              </label>
            </div>
            {!excludeMe && (
              <div className="split-form-row">
                <div className="flexible-content">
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
                <Button variant="ghost" type="button" onClick={myShareRemainder} className="split-form-use-remainder">
                  Use remainder
                </Button>
              </div>
            )}
          </Card>

          {/* Payee cards */}
          {shares.map(p => (
            <Card key={p.key} className="content-stack">
              {/* Payee picker + remove */}
              <div className="split-form-row-layout">
                <div className="row-content">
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
                  className="split-form-remove-payee"
                  aria-label="Remove payee"
                >
                  <X className="icon-standard-alt" />
                </Button>
              </div>

              {/* Amount */}
              <div className="split-form-row">
                <div className="flexible-content">
                  <label className="split-form-amount-owed">Amount owed</label>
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
                <Button variant="ghost" type="button" onClick={() => payeeRemainder(p.key)} className="split-form-use-remainder">
                  Use remainder
                </Button>
              </div>

              {/* Forgiven amount */}
              <div>
                <label className="split-form-amount-owed">Forgiven amount</label>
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
                  <p className="split-form-caption-small">Payments received</p>
                  <div className="selection-panel">
                    {p.settlementIds.map(id =>
                      txnRow(id, () => updateSettlements(p.key, p.settlementIds.filter(x => x !== id)), '+'),
                    )}
                  </div>
                </div>
              )}

              {/* Link payments toggle */}
              {p.linkOpen ? (
                <div className="compact-stack">
                  <div className="content-heading-row">
                    <p className="split-form-caption">Link a payment they made back to you</p>
                    <Button variant="unstyled"
                      type="button"
                      onClick={() => updateShare(p.key, { linkOpen: false })}
                      className="split-form-done"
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
                  className="split-form-link-payments"
                  aria-label="+ Link payments"
                >
                  + Link payments
                </Button>
              )}

              {payeeError[p.key] && p.touched && (
                <p role="alert" className="danger-caption">{payeeError[p.key]}</p>
              )}
            </Card>
          ))}
        </div>

        <Button variant="unstyled"
          type="button"
          onClick={() => setShares(prev => [...prev, newPayeeShare()])}
          className="split-form-add-payee"
        >
          <Plus className="icon-standard-alt" /> Add payee
        </Button>
      </DrawerSection>

      {/* 3 — Balance indicator (only shown once an expense is selected) */}
      {selectedExpenseIds.length > 0 && (
        <div className="split-form-stack-layout">
          <div className="split-form-heading-row-centered-small">
            <span className="split-form-text">Allocated</span>
            <span className={`numeric-text emphasis-text ${balanceOk ? "split-form-text-active" : "split-form-text-inactive"}`}>
              ₹{inr(allocated)} / ₹{inr(totalExpense)}
            </span>
          </div>
          <div className="split-form-scroll-area">
            <div
              className={`split-form-content ${balanceOk ? "split-form-content-active" : allocated > totalExpense ? "split-form-content-active-layout" : "split-form-content-inactive"}`}
              style={{ width: `${allocatedPct * 100}%` }}
            />
          </div>
          {!balanceOk && !isResolving && (
            <p className="muted-caption">
              {allocated > totalExpense
                ? `Over-allocated by ₹${inr(allocated - totalExpense)}.`
                : `₹${inr(remaining)} left to allocate.`}
            </p>
          )}
          <div className="split-form-heading-row-centered-small">
            <span className="split-form-text">Your net expense</span>
            <span className="numeric-text split-form-text-danger">₹{inr(myShareNum)}</span>
          </div>
        </div>
      )}

      {submitError && <p role="alert" className="split-form-text-danger-text-sm-text-negative-dim">{submitError}</p>}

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
      <div className="split-form-submit-actions">
        <Button variant="ghost" type="button" onClick={onClose} className="split-form-cancel">
          Cancel
        </Button>
        <Button variant="unstyled"
          type="button"
          onClick={handleSubmit}
          disabled={!canSubmit}
          className="split-form-action"
        >
          {initialSplit ? (updateSplitPending ? 'Saving…' : 'Save Changes') : (createSplitPending ? 'Creating…' : 'Create Split')}
        </Button>
      </div>
    </div>
  )
}
