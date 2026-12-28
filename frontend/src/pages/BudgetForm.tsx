import { ClassicBudgetFormPage } from '../designs/classic/pages/ClassicBudgetFormPage'
import { useDesign } from '../designs/context'
import { useBudgetFormPageController } from '../features/budgets/useBudgetFormPageController'

export default function BudgetFormPage() {
  const model = useBudgetFormPageController()
  const { renderers } = useDesign()
  const View = renderers?.BudgetFormPage ?? ClassicBudgetFormPage
  return <View {...model} />
}
