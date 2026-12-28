import { useRenderer } from '../designs/useRenderer'
import { useBudgetFormPageController } from '../features/budgets/useBudgetFormPageController'
import { ClassicBudgetFormPage } from '../designs/classic/pages/ClassicBudgetFormPage'

export default function BudgetFormPage() {
  const model = useBudgetFormPageController()
  const View = useRenderer('BudgetFormPage', ClassicBudgetFormPage)
  return <View {...model} />
}
