import type { AccountBalanceItem,BudgetSummaryItem,PendingSplitsSummary,PiggyBankSummaryItem,RecentTransaction } from '../../api/dashboard'
import { ClassicAccountBalances,ClassicBudgetSummaryList,ClassicPendingSplits,ClassicRecentTransactions,ClassicSavingsGoalList } from '../../designs/classic/features/dashboard/ClassicDashboardWidgets'
import { useDesign } from '../../designs/context'

export type RecentTransactionsProps = { items: RecentTransaction[] }

export function RecentTransactions(props: RecentTransactionsProps) {
  const { renderers } = useDesign()
  const View = renderers?.RecentTransactions ?? ClassicRecentTransactions
  return <View {...props} />
}

export type BudgetSummaryListProps = { items: BudgetSummaryItem[] }

export function BudgetSummaryList(props: BudgetSummaryListProps) {
  const { renderers } = useDesign()
  const View = renderers?.BudgetSummaryList ?? ClassicBudgetSummaryList
  return <View {...props} />
}

export type SavingsGoalListProps = { items: PiggyBankSummaryItem[] }

export function SavingsGoalList(props: SavingsGoalListProps) {
  const { renderers } = useDesign()
  const View = renderers?.SavingsGoalList ?? ClassicSavingsGoalList
  return <View {...props} />
}

export type PendingSplitsProps = { items: PendingSplitsSummary }

export function PendingSplits(props: PendingSplitsProps) {
  const { renderers } = useDesign()
  const View = renderers?.PendingSplits ?? ClassicPendingSplits
  return <View {...props} />
}

export type AccountBalancesProps = { items: AccountBalanceItem[] }

export function AccountBalances(props: AccountBalancesProps) {
  const { renderers } = useDesign()
  const View = renderers?.AccountBalances ?? ClassicAccountBalances
  return <View {...props} />
}
