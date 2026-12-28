import { ClassicTransactionFormPage } from '../designs/classic/pages/ClassicTransactionFormPage'
import { useDesign } from '../designs/context'
import { useTransactionFormPageController } from '../features/transactions/useTransactionFormPageController'

export default function TransactionFormPage() {
  const model = useTransactionFormPageController()
  const { renderers } = useDesign()
  const View = renderers?.TransactionFormPage ?? ClassicTransactionFormPage
  if (!model) return null
  return <View {...model} />
}
