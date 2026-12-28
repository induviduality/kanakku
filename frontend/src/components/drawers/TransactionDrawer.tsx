import { ClassicTransactionDrawer } from '../../designs/classic/features/transactions/ClassicTransactionDrawer'
import { useDesign } from '../../designs/context'
import { useTransactionDrawerController } from '../../features/transactions/useTransactionDrawerController'

export function TransactionDrawer(props: Parameters<typeof useTransactionDrawerController>[0]) {
  const model = useTransactionDrawerController(props)
  const { renderers } = useDesign()
  const View = renderers?.TransactionDrawer ?? ClassicTransactionDrawer
  return <View {...model} />
}
