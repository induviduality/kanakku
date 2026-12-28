import { ClassicBudgetCoreFields,ClassicBudgetDateFields } from '../../designs/classic/features/budgets/ClassicBudgetFields'
import { useDesign } from '../../designs/context'

export interface BudgetCoreFieldsProps {
  name: string
  amount: string
  currency: string
  onNameChange: (value: string) => void
  onAmountChange: (value: string) => void
  onCurrencyChange: (value: string) => void
}

export interface BudgetDateFieldsProps {
  startDate: string
  endDate: string
  onStartChange: (value: string) => void
  onEndChange: (value: string) => void
  startLabel?: string
  showEnd?: boolean
}

export function BudgetCoreFields(props: BudgetCoreFieldsProps) {
  const { renderers } = useDesign()
  const View = renderers?.BudgetCoreFields ?? ClassicBudgetCoreFields
  return <View {...props} />
}

export function BudgetDateFields(props: BudgetDateFieldsProps) {
  const { renderers } = useDesign()
  const View = renderers?.BudgetDateFields ?? ClassicBudgetDateFields
  return <View {...props} />
}
