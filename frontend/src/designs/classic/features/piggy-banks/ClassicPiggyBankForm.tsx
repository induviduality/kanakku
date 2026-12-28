import type { PiggyBankFormModel } from '../../../../features/piggy-banks/usePiggyBankFormController'
import { Button } from '../../../../ui/atoms/Button'
import { Input } from '../../../../ui/atoms/Input'
import { Textarea } from '../../../../ui/atoms/Textarea'
import { FormField } from '../../../../ui/molecules/FormField'

export function ClassicPiggyBankForm({
  handleSubmit,
  fieldIds,
  name,
  setName,
  targetAmount,
  setTargetAmount,
  currency,
  setCurrency,
  dateStarted,
  setDateStarted,
  targetDate,
  setTargetDate,
  variant,
  notes,
  setNotes,
  cancel,
  isLoading,
  submitLabel,
}: PiggyBankFormModel) {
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
