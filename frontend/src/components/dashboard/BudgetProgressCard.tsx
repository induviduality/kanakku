import type { BudgetSummaryItem } from '../../api/dashboard'
import { ClassicBudgetProgressCard } from '../../designs/classic/features/dashboard/ClassicBudgetProgressCard'
import { useDesign } from '../../designs/context'

export type BudgetProgressCardProps = { budget: BudgetSummaryItem }

export default function BudgetProgressCard(props: BudgetProgressCardProps) {
  const { renderers } = useDesign()
  const View = renderers?.BudgetProgressCard ?? ClassicBudgetProgressCard
  return <View {...props} />
}
