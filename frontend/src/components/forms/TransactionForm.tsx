import { useRenderer } from '../../designs/useRenderer'
import { useTransactionFormController } from '../../features/transactions/useTransactionFormController'
import { ClassicTransactionForm } from '../../designs/classic/features/transactions/ClassicTransactionForm'

export default function TransactionForm(props: Parameters<typeof useTransactionFormController>[0]) {
  const model = useTransactionFormController(props)
  const View = useRenderer('TransactionForm', ClassicTransactionForm)
  return <View {...model} />
}
