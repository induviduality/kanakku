import { INR_FORMAT, PCT_FORMAT } from '../../../features/dashboard/dashboardFormats'
import { RecentTransactions, BudgetSummaryList, SavingsGoalList, PendingSplits, AccountBalances } from '../../../features/dashboard/DashboardWidgets'
import { Link } from '@tanstack/react-router'
import CashFlowChart from '../../../components/dashboard/CashFlowChart'
import { Skeleton } from '../../../ui/atoms/Skeleton'
import { WidgetPanel } from '../../../ui/components/WidgetPanel'
import { BalanceCard, StatCard } from '../../../features/dashboard/SummaryCards'
import type { DashboardViewProps } from '../../../features/dashboard/dashboardModel'

export function DashboardSkeleton() {
  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28" />)}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Skeleton className="h-72" />
        <Skeleton className="h-72" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Skeleton className="h-48" />
        <Skeleton className="h-48" />
      </div>
    </div>
  )
}

export function DashboardError() {
  return <div className="p-6 text-center text-negative-dim">Failed to load dashboard. Please refresh.</div>
}

function Section({ title, linkTo, linkLabel, children }: { title: string; linkTo?: string; linkLabel?: string; children: React.ReactNode }) {
  return (
    <WidgetPanel title={title} action={linkTo && <Link to={linkTo} className="text-xs text-accent hover:text-accent-dim transition-colors">{linkLabel ?? 'View all →'}</Link>}>
      {children}
    </WidgetPanel>
  )
}

function asOfLabel(periodEndDateStr: string): string {
  const end = new Date(`${periodEndDateStr}T00:00:00`)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  if (end >= today) return 'today'
  return end.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function ClassicDashboard({ data, summary, label, dashboardParams, isFetching, balanceHidden, onToggleBalance }: DashboardViewProps) {
  const { inflow, outflow, netWorth, cash, owed, savingsRateDelta, totalEarmarked, availableCash, isOvercommitted } = summary

  return (
    <div className={`p-4 md:p-6 space-y-6 max-w-5xl mx-auto transition-opacity duration-200 ${isFetching ? 'opacity-50' : 'opacity-100'}`}>

      {/* Row 1 — summary stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <BalanceCard
          hidden={balanceHidden}
          onToggleHidden={onToggleBalance}
          netWorth={netWorth}
          cash={cash}
          owed={owed}
          totalEarmarked={totalEarmarked}
          availableCash={availableCash}
          isOvercommitted={isOvercommitted}
        />
        <StatCard label="Inflow"   amount={inflow}  format={INR_FORMAT} sub={label} />
        <StatCard label="Outflow"  amount={outflow} format={INR_FORMAT} sub={label} />
        <StatCard
          label="Savings Rate"
          amount={(data.savings_rate ?? 0) / 100}
          format={PCT_FORMAT}
          trend={savingsRateDelta != null ? { delta: savingsRateDelta, label: 'prev period' } : undefined}
        />
      </div>

      {/* Row 2 — recent transactions + budgets */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Section title="Recent Transactions" linkTo="/transactions">
          <RecentTransactions items={data.recent_transactions} />
        </Section>

        <Section title="Budgets" linkTo="/budgets">
          <BudgetSummaryList items={data.budgets_summary} />
        </Section>
      </div>

      {/* Row 3 — savings goals + pending splits */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Section title="Savings Goals" linkTo="/piggy-banks">
          <SavingsGoalList items={data.piggy_banks_summary} />
        </Section>

        <Section title="Pending Splits">
          <PendingSplits items={data.pending_splits_summary} />
        </Section>
      </div>

      {/* Row 4 — cash flow chart (full width) */}
      <Section title={`Cash Flow — ${label}`}>
        <CashFlowChart
          byAccount={data.cashflow_by_account}
          periodStart={dashboardParams.start_date ?? data.period_start}
          periodEnd={dashboardParams.end_date ?? data.period_end}
        />
      </Section>

      {/* Row 5 — account balances */}
      <Section title={`Account Balances — as of ${asOfLabel(data.period_end)}`} linkTo="/accounts">
        <AccountBalances items={data.account_balances} />
      </Section>

    </div>
  )
}
