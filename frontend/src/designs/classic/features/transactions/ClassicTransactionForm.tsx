import type { SpendingClassification } from '../../../../api/transactions'
import { SPENDING_CLASSIFICATION_LABELS } from '../../../../api/transactions'
import Autocomplete from '../../../../components/Autocomplete'
import MultiAutocomplete from '../../../../components/MultiAutocomplete'
import type { TransactionFormModel } from '../../../../features/transactions/useTransactionFormController'
import { Button } from '../../../../ui/atoms/Button'
import { Input } from '../../../../ui/atoms/Input'
import { Select } from '../../../../ui/atoms/Select'
import { Textarea } from '../../../../ui/atoms/Textarea'
import { FormField } from '../../../../ui/molecules/FormField'

export function ClassicTransactionForm({
  handleSubmit,
  TYPE_OPTIONS,
  setType,
  type,
  transactedAt,
  setTransactedAt,
  amount,
  setAmount,
  currency,
  setCurrency,
  accountId,
  setAccountId,
  sourceAccounts,
  destinationAccounts,
  toAccountId,
  setToAccountId,
  pmOptions,
  paymentMethodId,
  setPaymentMethodId,
  payeeOptions,
  payeeId,
  setPayeeId,
  createPayee,
  categoryOptions,
  selectedCategoryId,
  setSelectedCategoryId,
  createCategory,
  description,
  setDescription,
  externalRef,
  setExternalRef,
  notes,
  setNotes,
  tagOptions,
  selectedTags,
  setSelectedTags,
  createTag,
  budgetOptions,
  selectedBudgetId,
  setSelectedBudgetId,
  savingsGoalOptions,
  selectedPiggyBankId,
  setSelectedPiggyBankId,
  spendingClassification,
  setSpendingClassification,
  error,
  isSubmitting,
  submitLabel,
}: TransactionFormModel) {
  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {/* Type toggle */}
      <FormField label="Type" labelVariant="muted-spaced">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Transaction type">
          {TYPE_OPTIONS.map((t) => (
            <Button variant="unstyled"
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                type === t
                  ? t === 'opening_balance'
                    ? 'bg-accent/20 border-accent/50 text-accent'
                    : 'bg-accent-dim border-accent-dim text-white'
                  : 'bg-surface-2 border-border-strong text-fg-muted hover:border-accent'
              }`}
              aria-pressed={type === t}
            >
              {t === 'opening_balance' ? 'Opening Balance' : t.charAt(0).toUpperCase() + t.slice(1)}
            </Button>
          ))}
        </div>
        {type === 'opening_balance' && (
          <p className="mt-1.5 text-xs text-fg-faint">
            Sets the initial balance for a bank or cash account. Not allowed on credit cards or loans.
          </p>
        )}
      </FormField>

      {/* Date/time */}
      <div>
        <label htmlFor="txn-date" className="block text-sm font-medium text-fg-muted">Date & Time</label>
        <Input
          id="txn-date"
          type="datetime-local"
          value={transactedAt}
          onChange={(e) => setTransactedAt(e.target.value)}
          required
          className="mt-1"
        />
      </div>

      {/* Amount */}
      <FormField label="Amount" htmlFor="txn-amount" labelVariant="muted">
        <div className="mt-1 flex gap-2">
          <Input
            id="txn-amount"
            type="number"
            step="0.01"
            min="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            placeholder="0.00"
            className="flex-1"
          />
          <Input
            id="txn-currency"
            type="text"
            value={currency}
            onChange={(e) => setCurrency(e.target.value.toUpperCase())}
            placeholder="INR"
            maxLength={10}
            className="w-20"
            aria-label="Currency"
          />
        </div>
      </FormField>

      {/* Source account */}
      <div>
        <label htmlFor="txn-account" className="block text-sm font-medium text-fg-muted">
          {type === 'transfer' ? 'From Account' : 'Account'}
        </label>
        <Select
          id="txn-account"
          value={accountId}
          onChange={(e) => setAccountId(e.target.value)}
          required
          className="mt-1"
        >
          <option value="">Select account…</option>
          {sourceAccounts
            .map((a) => (
              <option key={a.id} value={a.id}>{a.name} ({a.currency})</option>
            ))}
        </Select>
      </div>

      {/* To account (transfers only) */}
      {type === 'transfer' && (
        <FormField label="To Account" htmlFor="txn-to-account" labelVariant="muted">
          <Select
            id="txn-to-account"
            value={toAccountId}
            onChange={(e) => setToAccountId(e.target.value)}
            required
            className="mt-1"
          >
            <option value="">Select destination…</option>
            {destinationAccounts.map((a) => (
              <option key={a.id} value={a.id}>{a.name} ({a.currency})</option>
            ))}
          </Select>
        </FormField>
      )}

      {/* Payment method */}
      {type !== 'transfer' && type !== 'opening_balance' && accountId && pmOptions.length > 0 && (
        <FormField label="Payment Method" htmlFor="txn-pm" labelVariant="muted">
          <Autocomplete
            id="txn-pm"
            options={pmOptions}
            value={paymentMethodId}
            onChange={setPaymentMethodId}
            placeholder="Select payment method…"
          />
        </FormField>
      )}

      {/* Payee (not for transfers or opening balance) */}
      {type !== 'transfer' && type !== 'opening_balance' && (
        <FormField label="Payee" htmlFor="txn-payee" labelVariant="muted">
          <Autocomplete
            id="txn-payee"
            options={payeeOptions}
            value={payeeId}
            onChange={setPayeeId}
            placeholder="Search or create payee…"
            onInlineCreate={createPayee}
          />
        </FormField>
      )}

      {/* Category (single-select with inline create, not for transfers or opening balance) */}
      {type !== 'transfer' && type !== 'opening_balance' && (
        <FormField label="Category" htmlFor="txn-category" labelVariant="muted">
          <div className="mt-1">
            <Autocomplete
              id="txn-category"
              options={categoryOptions}
              value={selectedCategoryId}
              onChange={setSelectedCategoryId}
              placeholder="Search or create category…"
              onInlineCreate={createCategory}
            />
          </div>
        </FormField>
      )}

      {/* Description */}
      <FormField label="Description" htmlFor="txn-desc" labelVariant="muted">
        <Input
          id="txn-desc"
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What was this for?"
          className="mt-1"
        />
      </FormField>

      {/* Reference / UTR */}
      <FormField label="Ref / UTR" htmlFor="txn-ref" labelVariant="muted">
        <Input
          id="txn-ref"
          type="text"
          value={externalRef}
          onChange={(e) => setExternalRef(e.target.value)}
          placeholder="UPI ref, UTR, cheque no., …"
          className="mt-1"
        />
      </FormField>

      {/* Notes */}
      <FormField label="Notes" htmlFor="txn-notes" labelVariant="muted">
        <Textarea variant="unstyled"
          id="txn-notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
          className="mt-1 w-full rounded-md border border-border-strong bg-surface-2 px-3 py-2 text-sm text-fg focus:outline-none focus:border-accent/50 focus:bg-surface-3 resize-none"
        />
      </FormField>

      {/* Tags — multi-select with inline create (not for opening balance) */}
      {type !== 'opening_balance' && (
        <FormField label="Tags" htmlFor="txn-tags" labelVariant="muted">
          <div className="mt-1">
            <MultiAutocomplete
              id="txn-tags"
              options={tagOptions}
              value={selectedTags}
              onChange={setSelectedTags}
              placeholder="Search or create tags…"
              onInlineCreate={createTag}
            />
          </div>
        </FormField>
      )}

      {/* Budget (expense only) */}
      {type === 'expense' && budgetOptions.length > 0 && (
        <FormField label="Budget" htmlFor="txn-budget" labelVariant="muted">
          <div className="mt-1">
            <Autocomplete
              id="txn-budget"
              options={budgetOptions}
              value={selectedBudgetId}
              onChange={setSelectedBudgetId}
              placeholder="Search budget…"
            />
          </div>
        </FormField>
      )}

      {/* Piggy bank (expense + income only) */}
      {type !== 'transfer' && type !== 'opening_balance' && savingsGoalOptions.length > 0 && (
        <FormField label="Savings Goal" htmlFor="txn-piggybank" labelVariant="muted">
          <div className="mt-1">
            <Autocomplete
              id="txn-piggybank"
              options={savingsGoalOptions}
              value={selectedPiggyBankId}
              onChange={setSelectedPiggyBankId}
              placeholder="Search savings goal…"
            />
          </div>
        </FormField>
      )}

      {/* Spending classification (expense + income only) */}
      {type !== 'transfer' && type !== 'opening_balance' && (
        <FormField label="Spending Classification" htmlFor="txn-classification" labelVariant="muted">
          <Select
            id="txn-classification"
            value={spendingClassification ?? ''}
            onChange={(e) =>
              setSpendingClassification((e.target.value as SpendingClassification) || null)
            }
            className="mt-1"
          >
            <option value="">— unclassified —</option>
            {(Object.entries(SPENDING_CLASSIFICATION_LABELS) as [SpendingClassification, string][]).map(
              ([value, label]) => (
                <option key={value} value={value}>{label}</option>
              )
            )}
          </Select>
        </FormField>
      )}

      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

      <Button variant="unstyled"
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-md bg-accent-dim px-4 py-2 text-sm font-semibold text-white hover:bg-accent disabled:opacity-50"
      >
        {isSubmitting ? 'Saving…' : submitLabel}
      </Button>
    </form>
  )
}
