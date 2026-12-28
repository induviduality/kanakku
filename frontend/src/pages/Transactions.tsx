import { TransactionDrawer } from '../components/drawers/TransactionDrawer'
import { ClassicTransactionsPage } from '../designs/classic/pages/ClassicTransactionsPage'
import { useDesign } from '../designs/context'
import { useTransactionsPageController } from '../features/transactions/useTransactionsPageController'

export default function Transactions() {
  const model = useTransactionsPageController()
  const { renderers } = useDesign()
  const View = renderers?.TransactionsPage ?? ClassicTransactionsPage
  const { drawerTransaction, drawerSplitId, drawerSplitTitle, setDrawerTransaction, setDrawerSplitId, setDrawerSplitTitle } = model
  return (
    <>
      <View {...model} />
      <TransactionDrawer
        transaction={drawerTransaction}
        splitId={drawerSplitId}
        splitTitle={drawerSplitTitle}
        onClose={() => { setDrawerTransaction(null); setDrawerSplitId(null); setDrawerSplitTitle(null) }}
      />
    </>
  )
}
