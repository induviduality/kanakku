import type { ReactNode } from 'react'
import type { SubscriptionFormModel } from '../../features/subscriptions/useSubscriptionFormController'
import { useSubscriptionFormController } from '../../features/subscriptions/useSubscriptionFormController'
import type { BillingCycle } from '../../api/subscriptions'
import { Button } from '../../ui/atoms/Button'
import { Input } from '../../ui/atoms/Input'
import { Select } from '../../ui/atoms/Select'
import { Textarea } from '../../ui/atoms/Textarea'
import { FormField } from '../../ui/molecules/FormField'

export function SubscriptionForm(props: Parameters<typeof useSubscriptionFormController>[0]) {
  const model = useSubscriptionFormController(props)
  return <SubscriptionFormView model={model} />
}

export function SubscriptionFormView({ model, cancel = model.cancel }: { model: SubscriptionFormModel; cancel?: ReactNode }) {

  return <SubscriptionFormContent {...model} cancel={cancel} />
}

function SubscriptionFormContent({
  handleSubmit,
  fieldIds,
  name,
  setName,
  amount,
  setAmount,
  currency,
  setCurrency,
  billingCycle,
  setBillingCycle,
  billingDay,
  setBillingDay,
  accountId,
  setAccountId,
  accounts,
  variant,
  url,
  setUrl,
  notes,
  setNotes,
  cancel,
  isLoading,
  submitLabel,
}: SubscriptionFormModel) {
  return (
    <form onSubmit={handleSubmit} className="form-stack">
      <FormField label="Name" htmlFor={fieldIds.name}>
        <Input variant="unstyled"
          id={fieldIds.name}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="field-control-standard"
        />
      </FormField>
      <div className="form-field-grid">
        <FormField label="Amount" htmlFor={fieldIds.amount}>
          <Input variant="unstyled"
            id={fieldIds.amount}
            type="number"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            className="field-control-standard"
          />
        </FormField>
        <FormField label="Currency" htmlFor={fieldIds.currency}>
          <Input variant="unstyled"
            id={fieldIds.currency}
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            required
            className="field-control-standard"
          />
        </FormField>
      </div>
      <div className="form-field-grid">
        <FormField label="Billing cycle" htmlFor={fieldIds.billingCycle}>
          <Select variant="unstyled"
            id={fieldIds.billingCycle}
            value={billingCycle}
            onChange={(e) => setBillingCycle(e.target.value as BillingCycle)}
            className="field-control-standard"
          >
            {(['daily', 'weekly', 'monthly', 'quarterly', 'yearly'] as const).map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </Select>
        </FormField>
        <FormField label="Billing day" htmlFor={fieldIds.billingDay}>
          <Input variant="unstyled"
            id={fieldIds.billingDay}
            type="number"
            min="0"
            value={billingDay}
            onChange={(e) => setBillingDay(e.target.value)}
            required
            className="field-control-standard"
          />
        </FormField>
      </div>
      <FormField label="Account" htmlFor={fieldIds.account}>
        <Select variant="unstyled"
          id={fieldIds.account}
          value={accountId}
          onChange={(e) => setAccountId(e.target.value)}
          required
          className="field-control-standard"
        >
          <option value="">Select account…</option>
          {accounts.map((a) => (
            <option key={a.id} value={a.id}>{a.name}</option>
          ))}
        </Select>
      </FormField>
      {variant === 'page' && (
        <FormField label="URL (optional)" htmlFor="sub-url">
          <Input variant="unstyled"
            id="sub-url"
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="field-control-standard"
          />
        </FormField>
      )}
      {variant === 'page' && (
        <FormField label="Notes (optional)" htmlFor="notes">
          <Textarea variant="unstyled"
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="field-control-standard"
          />
        </FormField>
      )}
      <div className="subscription-form-row">
        {cancel}
        <Button variant="unstyled"
          type="submit"
          disabled={isLoading}
          className="subscription-form-action"
        >
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
