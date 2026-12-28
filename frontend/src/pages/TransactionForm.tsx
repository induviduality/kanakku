import { useRenderer } from '../designs/useRenderer'
import { useTransactionFormPageController } from '../features/transactions/useTransactionFormPageController'
import { ClassicTransactionFormPage } from '../designs/classic/pages/ClassicTransactionFormPage'

export default function TransactionFormPage() {
  const model = useTransactionFormPageController()
  const View = useRenderer('TransactionFormPage', ClassicTransactionFormPage)
  if (!model) return null
  return <View {...model} />
}
