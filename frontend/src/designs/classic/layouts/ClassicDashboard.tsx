import { INR_FORMAT, PCT_FORMAT } from '../../../features/dashboard/dashboardFormats'
import { RecentTransactions, BudgetSummaryList, SavingsGoalList, PendingSplits, AccountBalances } from '../../../components/dashboard/DashboardWidgets'
import { Link } from '@tanstack/react-router'
import CashFlowChart from '../../../components/dashboard/CashFlowChart'
import { Skeleton } from '../../../ui/atoms/Skeleton'
import { WidgetPanel } from '../../../ui/components/WidgetPanel'
import { BalanceCard, StatCard } from '../../../components/dashboard/SummaryCards'
import type { DashboardViewProps } from '../../../features/dashboard/dashboardModel'

export function DashboardSkeleton() {
  return (
    <div className="dashboard-skeleton-stack">
      <div className="dashboard-skeleton-grid">
        {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="dashboard-skeleton-statistic" />)}
      </div>
      <div className="two-column-content">
        <Skeleton className="dashboard-skeleton-chart" />
        <Skeleton className="dashboard-skeleton-chart" />
      </div>
      <div className="two-column-content">
        <Skeleton className="dashboard-skeleton-secondary-widget" />
        <Skeleton className="dashboard-skeleton-secondary-widget" />
      </div>
    </div>
  )
}

export function DashboardError() {
  return <div className="dashboard-error-text">Failed to load dashboard. Please refresh.</div>
}

function Section({ title, linkTo, linkLabel, children }: { title: string; linkTo?: string; linkLabel?: string; children: React.ReactNode }) {
  return (
    <WidgetPanel title={title} action={linkTo && <Link to={linkTo} className="section-action">{linkLabel ?? 'View all →'}</Link>}>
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
    <div className={`dashboard-layout ${isFetching ? "dashboard-fetching" : "dashboard-ready"}`}>

      {/* Row 1 — summary stats */}
      <div className="dashboard-summary-grid">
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
      <div className="two-column-content">
        <Section title="Recent Transactions" linkTo="/transactions">
          <RecentTransactions items={data.recent_transactions} />
        </Section>

        <Section title="Budgets" linkTo="/budgets">
          <BudgetSummaryList items={data.budgets_summary} />
        </Section>
      </div>

      {/* Row 3 — savings goals + pending splits */}
      <div className="two-column-content">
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
