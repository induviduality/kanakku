import { ClassicTransactionActions } from '../../designs/classic/features/transactions/ClassicTransactionActions'
import { useDesign } from '../../designs/context'

export type TransactionActionsProps = { onEdit: () => void; onDelete: () => void; mobile?: boolean }

export function TransactionActions(props: TransactionActionsProps) {
  const { renderers } = useDesign()
  const View = renderers?.TransactionActions ?? ClassicTransactionActions
  return <View {...props} />
}
