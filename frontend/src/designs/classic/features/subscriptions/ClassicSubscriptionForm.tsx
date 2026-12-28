import type { BillingCycle } from '../../../../api/subscriptions'
import type { SubscriptionFormModel } from '../../../../features/subscriptions/useSubscriptionFormController'
import { Button } from '../../../../ui/atoms/Button'
import { Input } from '../../../../ui/atoms/Input'
import { Select } from '../../../../ui/atoms/Select'
import { Textarea } from '../../../../ui/atoms/Textarea'
import { FormField } from '../../../../ui/molecules/FormField'

export function ClassicSubscriptionForm({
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
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField label="Name" htmlFor={fieldIds.name}>
        <Input variant="unstyled"
          id={fieldIds.name}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="mt-1 block w-full rounded border border-gray-300 px-3 py-2 text-sm"
        />
      </FormField>
      <div className="grid grid-cols-2 gap-3">
        <FormField label="Amount" htmlFor={fieldIds.amount}>
          <Input variant="unstyled"
            id={fieldIds.amount}
            type="number"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            className="mt-1 block w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>
        <FormField label="Currency" htmlFor={fieldIds.currency}>
          <Input variant="unstyled"
            id={fieldIds.currency}
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            required
            className="mt-1 block w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <FormField label="Billing cycle" htmlFor={fieldIds.billingCycle}>
          <Select variant="unstyled"
            id={fieldIds.billingCycle}
            value={billingCycle}
            onChange={(e) => setBillingCycle(e.target.value as BillingCycle)}
            className="mt-1 block w-full rounded border border-gray-300 px-3 py-2 text-sm"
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
            className="mt-1 block w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>
      </div>
      <FormField label="Account" htmlFor={fieldIds.account}>
        <Select variant="unstyled"
          id={fieldIds.account}
          value={accountId}
          onChange={(e) => setAccountId(e.target.value)}
          required
          className="mt-1 block w-full rounded border border-gray-300 px-3 py-2 text-sm"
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
            className="mt-1 block w-full rounded border border-gray-300 px-3 py-2 text-sm"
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
            className="mt-1 block w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>
      )}
      <div className="flex justify-end gap-2 pt-2">
        {cancel}
        <Button variant="unstyled"
          type="submit"
          disabled={isLoading}
          className="rounded bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
