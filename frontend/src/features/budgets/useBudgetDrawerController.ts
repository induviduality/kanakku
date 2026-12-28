import { useState } from 'react'
import { useGetBudget,useGetBudgetTransactions } from '../../api/budgets'
import type { Transaction } from '../../api/transactions'
import { usePeriod } from '../../lib/period-context'

interface Props {
  budgetId: string | null
  onClose: () => void
}

export function useBudgetDrawerController({ budgetId, onClose }: Props) {
  const { dashboardParams, rangeStart, rangeEnd } = usePeriod()
  const { data: budget, isLoading } = useGetBudget(budgetId ?? '')
  const { data: txnsData, isLoading: txnsLoading } = useGetBudgetTransactions(
    budgetId ?? '',
    dashboardParams.start_date ? rangeStart : undefined,
    dashboardParams.end_date ? rangeEnd : undefined,
  )
  const [selectedTxn, setSelectedTxn] = useState<Transaction | null>(null)

  const spent = parseFloat(txnsData?.total_spent ?? '0')
  const total = budget ? parseFloat(budget.amount) : 0
  const pct = total > 0 ? Math.min(100, (spent / total) * 100) : 0
  const remaining = Math.max(0, total - spent)
  const overBudget = spent > total
  return {
    budgetId,
    onClose,
    budget,
    isLoading,
    pct,
    spent,
    total,
    overBudget,
    remaining,
    dashboardParams,
    txnsData,
    txnsLoading,
    setSelectedTxn,
    selectedTxn,
  }
}

export type BudgetDrawerModel = ReturnType<typeof useBudgetDrawerController>
