import { ClassicBudgetDrawer } from '../../designs/classic/features/budgets/ClassicBudgetDrawer'
import { useDesign } from '../../designs/context'
import { useBudgetDrawerController } from '../../features/budgets/useBudgetDrawerController'

export function BudgetDrawer(props: Parameters<typeof useBudgetDrawerController>[0]) {
  const model = useBudgetDrawerController(props)
  const { renderers } = useDesign()
  const View = renderers?.BudgetDrawer ?? ClassicBudgetDrawer
  return <View {...model} />
}
