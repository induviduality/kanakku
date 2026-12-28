import { TransactionDrawer } from '../components/drawers/TransactionDrawer'
import { ClassicBudgetDetailPage } from '../designs/classic/pages/ClassicBudgetDetailPage'
import { useDesign } from '../designs/context'
import { useBudgetDetailPageController } from '../features/budgets/useBudgetDetailPageController'

export default function BudgetDetail() {
  const model = useBudgetDetailPageController()
  const { renderers } = useDesign()
  const View = renderers?.BudgetDetailPage ?? ClassicBudgetDetailPage
  const { selectedTxn, setSelectedTxn } = model
  return (
    <>
      <View {...model} />
      {!model.budgetLoading && !!model.budget && (
        <TransactionDrawer transaction={selectedTxn} onClose={() => setSelectedTxn(null)} />
      )}
    </>
  )
}
