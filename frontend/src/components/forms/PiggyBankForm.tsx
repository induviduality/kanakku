import type { ReactNode } from 'react'
import type { PiggyBankFormModel } from '../../features/piggy-banks/usePiggyBankFormController'
import { usePiggyBankFormController } from '../../features/piggy-banks/usePiggyBankFormController'
import { Button } from '../../ui/atoms/Button'
import { Input } from '../../ui/atoms/Input'
import { Textarea } from '../../ui/atoms/Textarea'
import { FormField } from '../../ui/molecules/FormField'

export function PiggyBankForm(props: Parameters<typeof usePiggyBankFormController>[0]) {
  const model = usePiggyBankFormController(props)
  return <PiggyBankFormView model={model} />
}

export function PiggyBankFormView({ model, cancel = model.cancel }: { model: PiggyBankFormModel; cancel?: ReactNode }) {

  return <PiggyBankFormContent {...model} cancel={cancel} />
}

function PiggyBankFormContent({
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
        <FormField label="Target amount" htmlFor={fieldIds.targetAmount}>
          <Input variant="unstyled"
            id={fieldIds.targetAmount}
            type="number"
            step="0.01"
            value={targetAmount}
            onChange={(e) => setTargetAmount(e.target.value)}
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
        <FormField label="Date started (optional)" htmlFor={fieldIds.dateStarted}>
          <Input variant="unstyled"
            id={fieldIds.dateStarted}
            type="date"
            value={dateStarted}
            onChange={(e) => setDateStarted(e.target.value)}
            className="field-control-standard"
          />
        </FormField>
        <FormField label="Target date (optional)" htmlFor={fieldIds.targetDate}>
          <Input variant="unstyled"
            id={fieldIds.targetDate}
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="field-control-standard"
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
            className="field-control-standard"
          />
        </FormField>
      )}
      <div className="piggy-bank-form-row">
        {cancel}
        <Button variant="unstyled"
          type="submit"
          disabled={isLoading}
          className="piggy-bank-form-action"
        >
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
