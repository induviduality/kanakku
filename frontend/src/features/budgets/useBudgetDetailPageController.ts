import { useParams } from '@tanstack/react-router'
import { useState } from 'react'
import { useGetBudget,useGetBudgetTransactions } from '../../api/budgets'
import type { Transaction } from '../../api/transactions'
import { usePeriod } from '../../lib/period-context'

export function useBudgetDetailPageController() {
  const { budgetId } = useParams({ from: '/budgets/$budgetId' })
  const { dashboardParams, rangeStart, rangeEnd } = usePeriod()
  const { data: budget, isLoading: budgetLoading } = useGetBudget(budgetId)
  const { data: txnsData, isLoading: txnsLoading } = useGetBudgetTransactions(
    budgetId,
    dashboardParams.start_date ? rangeStart : undefined,
    dashboardParams.end_date ? rangeEnd : undefined,
  )
  const [selectedTxn, setSelectedTxn] = useState<Transaction | null>(null)
  const spent = parseFloat(txnsData?.total_spent ?? '0')
  const total = parseFloat(budget?.amount ?? '0')
  const pct = total > 0 ? Math.min(100, (spent / total) * 100) : 0

  return {
    spent,
    total,
    pct,
    budgetLoading,
    budget,
    txnsData,
    txnsLoading,
    setSelectedTxn,
    selectedTxn,
  }
}

export type BudgetDetailPageModel = ReturnType<typeof useBudgetDetailPageController>
