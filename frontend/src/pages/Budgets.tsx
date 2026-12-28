import { BudgetDrawer } from '../components/drawers/BudgetDrawer'
import { ClassicBudgetsPage } from '../designs/classic/pages/ClassicBudgetsPage'
import { useDesign } from '../designs/context'
import { useBudgetsPageController } from '../features/budgets/useBudgetsPageController'

export default function Budgets() {
  const model = useBudgetsPageController()
  const { renderers } = useDesign()
  const View = renderers?.BudgetsPage ?? ClassicBudgetsPage
  const { drawerBudgetId, setDrawerBudgetId } = model
  return (
    <>
      <View {...model} />
      <BudgetDrawer budgetId={drawerBudgetId} onClose={() => setDrawerBudgetId(null)} />
    </>
  )
}
