import { ClassicBudgetRecurrenceSelect,ClassicBudgetScheduleFields } from '../../designs/classic/features/budgets/ClassicBudgetRecurrenceFields'
import { useDesign } from '../../designs/context'

interface ScheduleProps {
  scheduleKind: 'predefined' | 'custom'
  setScheduleKind: (value: 'predefined' | 'custom') => void
  predefined: string
  setPredefined: (value: string) => void
  customDays: string
  setCustomDays: (value: string) => void
}

export type BudgetScheduleFieldsProps = ScheduleProps

export function BudgetScheduleFields(props: BudgetScheduleFieldsProps) {
  const { renderers } = useDesign()
  const View = renderers?.BudgetScheduleFields ?? ClassicBudgetScheduleFields
  return <View {...props} />
}

export type BudgetRecurrenceSelectProps = { rrule: string; setRrule: (value: string) => void }

export function BudgetRecurrenceSelect(props: BudgetRecurrenceSelectProps) {
  const { renderers } = useDesign()
  const View = renderers?.BudgetRecurrenceSelect ?? ClassicBudgetRecurrenceSelect
  return <View {...props} />
}
