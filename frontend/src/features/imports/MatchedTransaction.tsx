import { ClassicMatchedTransaction } from '../../designs/classic/features/imports/ClassicMatchedTransaction'
import { useDesign } from '../../designs/context'
import { useMatchedTransactionController } from './useMatchedTransactionController'

export function MatchedTransaction(props: Parameters<typeof useMatchedTransactionController>[0]) {
  const model = useMatchedTransactionController(props)
  const { renderers } = useDesign()
  const View = renderers?.MatchedTransaction ?? ClassicMatchedTransaction
  return <View {...model} />
}
