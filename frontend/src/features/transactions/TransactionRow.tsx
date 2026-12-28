import type { Transaction } from '../../api/transactions'
import { ClassicTransactionRow } from '../../designs/classic/features/transactions/ClassicTransactionRow'
import { useDesign } from '../../designs/context'

export interface TransactionRowProps {
  transaction: Transaction
  accountName: string
  toAccountName?: string
  payeeName?: string
  isSelected: boolean
  onClick: () => void
  showCheckbox: boolean
}

export function TransactionRow(props: TransactionRowProps) {
  const { renderers } = useDesign()
  const View = renderers?.TransactionRow ?? ClassicTransactionRow
  return <View {...props} />
}
