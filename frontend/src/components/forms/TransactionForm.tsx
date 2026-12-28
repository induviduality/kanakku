import type { TransactionFormModel } from '../../features/transactions/useTransactionFormController'
import { useTransactionFormController } from '../../features/transactions/useTransactionFormController'
import type { SpendingClassification } from '../../api/transactions'
import Autocomplete from '../../ui/components/selection/Autocomplete'
import MultiAutocomplete from '../../ui/components/selection/MultiAutocomplete'
import { Button } from '../../ui/atoms/Button'
import { Input } from '../../ui/atoms/Input'
import { Select } from '../../ui/atoms/Select'
import { Textarea } from '../../ui/atoms/Textarea'
import { FormField } from '../../ui/molecules/FormField'

export default function TransactionForm(props: Parameters<typeof useTransactionFormController>[0]) {
  const model = useTransactionFormController(props)
  return <TransactionFormView model={model} />
}

export function TransactionFormView({ model }: { model: TransactionFormModel }) {

  return <TransactionFormContent {...model} />
}

function TransactionFormContent({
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
  classificationOptions,
  setSpendingClassification,
  error,
  isSubmitting,
  submitLabel,
}: TransactionFormModel) {
  return (
    <form onSubmit={handleSubmit} noValidate className="financial-form">
      {/* Type toggle */}
      <FormField label="Type" labelVariant="muted-spaced">
        <div className="choice-group" role="group" aria-label="Transaction type">
          {TYPE_OPTIONS.map((t) => (
            <Button variant="unstyled"
              key={t}
              type="button"
              onClick={() => setType(t)}
              className="choice-button" data-type={t}
              aria-pressed={type === t}
            >
              {t === 'opening_balance' ? 'Opening Balance' : t.charAt(0).toUpperCase() + t.slice(1)}
            </Button>
          ))}
        </div>
        {type === 'opening_balance' && (
          <p className="form-field-help">
            Sets the initial balance for a bank or cash account. Not allowed on credit cards or loans.
          </p>
        )}
      </FormField>

      {/* Date/time */}
      <div>
        <label htmlFor="txn-date" className="field-label">Date & Time</label>
        <Input
          id="txn-date"
          type="datetime-local"
          value={transactedAt}
          onChange={(e) => setTransactedAt(e.target.value)}
          required
          className="field-control"
        />
      </div>

      {/* Amount */}
      <FormField label="Amount" htmlFor="txn-amount" labelVariant="muted">
        <div className="amount-field">
          <Input
            id="txn-amount"
            type="number"
            step="0.01"
            min="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            placeholder="0.00"
            className="amount-input"
          />
          <Input
            id="txn-currency"
            type="text"
            value={currency}
            onChange={(e) => setCurrency(e.target.value.toUpperCase())}
            placeholder="INR"
            maxLength={10}
            className="currency-select"
            aria-label="Currency"
          />
        </div>
      </FormField>

      {/* Source account */}
      <div>
        <label htmlFor="txn-account" className="field-label">
          {type === 'transfer' ? 'From Account' : 'Account'}
        </label>
        <Select
          id="txn-account"
          value={accountId}
          onChange={(e) => setAccountId(e.target.value)}
          required
          className="field-control"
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
            className="field-control"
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
          <div className="field-control">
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
          className="field-control"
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
          className="field-control"
        />
      </FormField>

      {/* Notes */}
      <FormField label="Notes" htmlFor="txn-notes" labelVariant="muted">
        <Textarea variant="unstyled"
          id="txn-notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
          className="form-notes"
        />
      </FormField>

      {/* Tags — multi-select with inline create (not for opening balance) */}
      {type !== 'opening_balance' && (
        <FormField label="Tags" htmlFor="txn-tags" labelVariant="muted">
          <div className="field-control">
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
          <div className="field-control">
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
          <div className="field-control">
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
            className="field-control"
          >
            <option value="">— unclassified —</option>
            {classificationOptions.map(
              ([value, label]) => (
                <option key={value} value={value}>{label}</option>
              )
            )}
          </Select>
        </FormField>
      )}

      {error && <p role="alert" className="form-error">{error}</p>}

      <Button variant="unstyled"
        type="submit"
        disabled={isSubmitting}
        className="form-submit"
      >
        {isSubmitting ? 'Saving…' : submitLabel}
      </Button>
    </form>
  )
}
