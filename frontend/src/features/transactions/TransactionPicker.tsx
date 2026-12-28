import { ClassicTransactionPicker } from '../../designs/classic/features/transactions/ClassicTransactionPicker'
import { useDesign } from '../../designs/context'
import { useTransactionPickerController } from './useTransactionPickerController'

export function TransactionPicker(props: Parameters<typeof useTransactionPickerController>[0]) {
  const model = useTransactionPickerController(props)
  const { renderers } = useDesign()
  const View = renderers?.TransactionPicker ?? ClassicTransactionPicker
  return <View {...model} />
}

export type { TransactionPickerProps } from './useTransactionPickerController'
