import { useState, useEffect, type ReactNode } from 'react'
import type { Subscription, SubscriptionCreate, BillingCycle } from '../../api/subscriptions'
import { FormField } from '../../ui/molecules/FormField'
import { Input } from '../../ui/atoms/Input'
import { Textarea } from '../../ui/atoms/Textarea'
import { Button } from '../../ui/atoms/Button'
import { Select } from '../../ui/atoms/Select'
import { useAccounts } from '../../api/accounts'

interface Props {
  initial?: Subscription | null
  variant: 'inline' | 'page'
  isLoading: boolean
  onSubmit: (data: SubscriptionCreate) => void
  cancel: ReactNode
  submitLabel: string
}

export function SubscriptionForm({ initial: existing, variant, isLoading, onSubmit, cancel, submitLabel }: Props) {
  const { data: accounts = [] } = useAccounts()
  const fieldIds = variant === 'inline' ? {
    name: 'sub-name',
    amount: 'sub-amount',
    currency: 'sub-currency',
    billingCycle: 'sub-cycle',
    billingDay: 'sub-day',
    account: 'sub-account',
  } : {
    name: 'name',
    amount: 'amount',
    currency: 'currency',
    billingCycle: 'billing-cycle',
    billingDay: 'billing-day',
    account: 'account',
  }
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [currency, setCurrency] = useState('INR')
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly')
  const [billingDay, setBillingDay] = useState('1')
  const [accountId, setAccountId] = useState('')
  const [url, setUrl] = useState('')
  const [notes, setNotes] = useState('')

  useEffect(() => {
    if (existing) {
      setName(existing.name)
      setAmount(existing.amount)
      setCurrency(existing.currency)
      setBillingCycle(existing.billing_cycle)
      setBillingDay(String(existing.billing_day))
      setAccountId(existing.account_id)
      setUrl(existing.url ?? '')
      setNotes(existing.notes ?? '')
    }
  }, [existing])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (variant === 'inline' && !accountId) return
    const data: SubscriptionCreate = {
      name,
      amount,
      currency,
      billing_cycle: billingCycle,
      billing_day: parseInt(billingDay, 10),
      account_id: accountId,
      ...(variant === 'page' ? { url: url || undefined, notes: notes || undefined } : {}),
    }
    onSubmit(data)
  }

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
