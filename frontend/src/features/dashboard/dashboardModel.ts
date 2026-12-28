import type { DashboardData, DashboardParams } from '../../api/dashboard'
import { isLiability } from '../../lib/balance'

export function getDashboardSummary(data: DashboardData) {
  const inflow = parseFloat(data.inflow)
  const outflow = parseFloat(data.outflow)
  const netWorth = parseFloat(data.total_balance)
  const cash = data.account_balances.filter(a => !isLiability(a.type)).reduce((s, a) => s + parseFloat(a.balance), 0)
  const owed = Math.max(0, -data.account_balances.filter(a => isLiability(a.type)).reduce((s, a) => s + parseFloat(a.balance), 0))
  const savingsRateDelta = data.savings_rate != null && data.prev_savings_rate != null
    ? data.savings_rate - data.prev_savings_rate
    : null
  return {
    inflow, outflow, netWorth, cash, owed, savingsRateDelta,
    totalEarmarked: parseFloat(data.total_earmarked || '0'),
    availableCash: parseFloat(data.available_cash || '0'),
    isOvercommitted: !!data.is_overcommitted,
  }
}

export interface DashboardViewProps {
  data: DashboardData
  summary: ReturnType<typeof getDashboardSummary>
  label: string
  dashboardParams: DashboardParams
  isFetching: boolean
  balanceHidden: boolean
  onToggleBalance: () => void
}
