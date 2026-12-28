import { useRenderer } from '../designs/useRenderer'
import { useBudgetDetailPageController } from '../features/budgets/useBudgetDetailPageController'
import { ClassicBudgetDetailPage } from '../designs/classic/pages/ClassicBudgetDetailPage'

export default function BudgetDetail() {
  const model = useBudgetDetailPageController()
  const View = useRenderer('BudgetDetailPage', ClassicBudgetDetailPage)
  return <View {...model} />
}
