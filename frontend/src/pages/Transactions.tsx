import { useRenderer } from '../designs/useRenderer'
import { useTransactionsPageController } from '../features/transactions/useTransactionsPageController'
import { ClassicTransactionsPage } from '../designs/classic/pages/ClassicTransactionsPage'

export default function Transactions() {
  const model = useTransactionsPageController()
  const View = useRenderer('TransactionsPage', ClassicTransactionsPage)
  return <View {...model} />
}
