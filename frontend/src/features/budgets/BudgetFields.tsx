import { Input } from '../../ui/atoms/Input'
import { FormField } from '../../ui/molecules/FormField'

const inputClass = 'mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500'

interface BudgetCoreFieldsProps {
  name: string
  amount: string
  currency: string
  onNameChange: (value: string) => void
  onAmountChange: (value: string) => void
  onCurrencyChange: (value: string) => void
}

export function BudgetCoreFields({ name, amount, currency, onNameChange, onAmountChange, onCurrencyChange }: BudgetCoreFieldsProps) {
  return (
    <>
      <FormField label="Name" htmlFor="budget-name">
        <Input variant="unstyled" id="budget-name" value={name} onChange={e => onNameChange(e.target.value)} required className={inputClass} />
      </FormField>
      <div className="grid grid-cols-2 gap-3">
        <FormField label="Amount" htmlFor="budget-amount">
          <Input variant="unstyled" id="budget-amount" type="number" min="0.01" step="0.01" value={amount} onChange={e => onAmountChange(e.target.value)} required className={inputClass} />
        </FormField>
        <FormField label="Currency" htmlFor="budget-currency">
          <Input variant="unstyled" id="budget-currency" value={currency} onChange={e => onCurrencyChange(e.target.value)} required className={inputClass} />
        </FormField>
      </div>
    </>
  )
}

interface BudgetDateFieldsProps {
  startDate: string
  endDate: string
  onStartChange: (value: string) => void
  onEndChange: (value: string) => void
  startLabel?: string
  showEnd?: boolean
}

export function BudgetDateFields({ startDate, endDate, onStartChange, onEndChange, startLabel = 'Start date', showEnd = true }: BudgetDateFieldsProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <FormField label={startLabel} htmlFor="budget-start">
        <Input variant="unstyled" id="budget-start" type="date" value={startDate} onChange={e => onStartChange(e.target.value)} className={inputClass} />
      </FormField>
      {showEnd && (
        <FormField label="End date" htmlFor="budget-end">
          <Input variant="unstyled" id="budget-end" type="date" value={endDate} onChange={e => onEndChange(e.target.value)} className={inputClass} />
        </FormField>
      )}
    </div>
  )
}
