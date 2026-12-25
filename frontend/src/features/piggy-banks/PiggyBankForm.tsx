import { useState, useEffect, type ReactNode } from 'react'
import type { PiggyBank, PiggyBankCreate } from '../../api/piggy_banks'
import { FormField } from '../../ui/molecules/FormField'
import { Input } from '../../ui/atoms/Input'
import { Textarea } from '../../ui/atoms/Textarea'
import { Button } from '../../ui/atoms/Button'

interface Props {
  initial?: PiggyBank | null
  variant: 'inline' | 'page'
  isLoading: boolean
  onSubmit: (data: PiggyBankCreate) => void
  cancel: ReactNode
  submitLabel: string
}

export function PiggyBankForm({ initial: existing, variant, isLoading, onSubmit, cancel, submitLabel }: Props) {
  const fieldIds = variant === 'inline' ? {
    name: 'pig-name',
    targetAmount: 'pig-target',
    currency: 'pig-currency',
    dateStarted: 'pig-started',
    targetDate: 'pig-date',
  } : {
    name: 'name',
    targetAmount: 'target-amount',
    currency: 'currency',
    dateStarted: 'date-started',
    targetDate: 'target-date',
  }
  const [name, setName] = useState('')
  const [targetAmount, setTargetAmount] = useState('')
  const [currency, setCurrency] = useState('INR')
  const [dateStarted, setDateStarted] = useState('')
  const [targetDate, setTargetDate] = useState('')
  const [notes, setNotes] = useState('')

  useEffect(() => {
    if (existing) {
      setName(existing.name)
      setTargetAmount(existing.target_amount)
      setCurrency(existing.currency)
      setDateStarted(existing.date_started ?? '')
      setTargetDate(existing.target_date ?? '')
      setNotes(existing.notes ?? '')
    }
  }, [existing])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const data: PiggyBankCreate = {
      name,
      target_amount: targetAmount,
      currency,
      date_started: dateStarted || undefined,
      target_date: targetDate || undefined,
      ...(variant === 'page' ? { notes: notes || undefined } : {}),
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
        <FormField label="Target amount" htmlFor={fieldIds.targetAmount}>
          <Input variant="unstyled"
            id={fieldIds.targetAmount}
            type="number"
            step="0.01"
            value={targetAmount}
            onChange={(e) => setTargetAmount(e.target.value)}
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
        <FormField label="Date started (optional)" htmlFor={fieldIds.dateStarted}>
          <Input variant="unstyled"
            id={fieldIds.dateStarted}
            type="date"
            value={dateStarted}
            onChange={(e) => setDateStarted(e.target.value)}
            className="mt-1 block w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>
        <FormField label="Target date (optional)" htmlFor={fieldIds.targetDate}>
          <Input variant="unstyled"
            id={fieldIds.targetDate}
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="mt-1 block w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>
      </div>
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
