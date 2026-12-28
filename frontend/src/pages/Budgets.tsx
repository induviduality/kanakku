import { useRenderer } from '../designs/useRenderer'
import { useBudgetsPageController } from '../features/budgets/useBudgetsPageController'
import { ClassicBudgetsPage } from '../designs/classic/pages/ClassicBudgetsPage'

export default function Budgets() {
  const model = useBudgetsPageController()
  const View = useRenderer('BudgetsPage', ClassicBudgetsPage)
  return <View {...model} />
}
