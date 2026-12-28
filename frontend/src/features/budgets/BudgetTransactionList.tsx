import type { BudgetTransactionItem } from '../../api/budgets'
import type { Transaction } from '../../api/transactions'
import { ClassicBudgetTransactionList } from '../../designs/classic/features/budgets/ClassicBudgetTransactionList'
import { useDesign } from '../../designs/context'

export type BudgetTransactionListProps = { items: BudgetTransactionItem[]; onSelect: (transaction: Transaction) => void; variant?: 'page' | 'drawer' }

export function BudgetTransactionList(props: BudgetTransactionListProps) {
  const { renderers } = useDesign()
  const View = renderers?.BudgetTransactionList ?? ClassicBudgetTransactionList
  return <View {...props} />
}
