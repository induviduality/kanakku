import type { TransactionFormModel } from '../../features/transactions/useTransactionFormController'
import { ClassicTransactionForm } from '../../designs/classic/features/transactions/ClassicTransactionForm'
import { useDesign } from '../../designs/context'
import { useTransactionFormController } from '../../features/transactions/useTransactionFormController'

export default function TransactionForm(props: Parameters<typeof useTransactionFormController>[0]) {
  const model = useTransactionFormController(props)
  return <TransactionFormView model={model} />
}

export function TransactionFormView({ model }: { model: TransactionFormModel }) {
  const { renderers } = useDesign()
  const View = renderers?.TransactionForm ?? ClassicTransactionForm
  return <View {...model} />
}
