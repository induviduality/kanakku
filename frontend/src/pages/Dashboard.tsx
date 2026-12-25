import { Button } from '../ui/atoms/Button'
import NumberFlow from '@number-flow/react'
import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useGetDashboard } from '../api/dashboard'
import BudgetProgressCard from '../components/dashboard/BudgetProgressCard'
import CashFlowChart from '../components/dashboard/CashFlowChart'
import PiggyBankProgressRing from '../components/dashboard/PiggyBankProgressRing'
import { usePeriod } from '../lib/period-context'
import { formatAccountBalance, isLiability, TONE_CLASS } from '../lib/balance'

// ── Skeleton ────────────────────────────────────────────────────────────────

function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse bg-surface-2 rounded-lg ${className}`} />
}

function DashboardSkeleton() {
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

// ── Section wrapper ──────────────────────────────────────────────────────────

function Section({
  title,
  linkTo,
  linkLabel,
  children,
}: {
  title: string
  linkTo?: string
  linkLabel?: string
  children: React.ReactNode
}) {
  return (
    <div className="kk-panel">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-fg tracking-tight">{title}</h2>
        {linkTo && (
          <Link to={linkTo} className="text-xs text-accent hover:text-accent-dim transition-colors">
            {linkLabel ?? 'View all →'}
          </Link>
        )}
      </div>
      {children}
    </div>
  )
}

// ── Stat cards ───────────────────────────────────────────────────────────────

const INR_FORMAT = {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
} as const

const PCT_FORMAT = {
  style: 'percent',
  maximumFractionDigits: 1,
} as const

function StatCard({
  label,
  amount,
  format,
  sub,
  trend,
}: {
  label: string
  amount: number
  format?: Parameters<typeof NumberFlow>[0]['format']
  sub?: string
  trend?: { delta: number | null; label: string }
}) {
  const [displayed, setDisplayed] = useState(0)
  useEffect(() => { setDisplayed(amount) }, [amount])

  return (
    <div className="kk-card">
      <p className="kk-label">{label}</p>
      <NumberFlow
        value={displayed}
        format={format}
        className="text-2xl font-bold text-fg mt-2 kk-mono block"
      />
      <div className="flex items-center gap-2 mt-1 min-h-[1.25rem]">
        {sub && <p className="text-xs text-fg-faint">{sub}</p>}
        {trend?.delta != null && (
          <span className={`text-xs font-medium ${trend.delta >= 0 ? 'text-positive-dim' : 'text-negative-dim'}`}>
            {trend.delta >= 0 ? '▲' : '▼'} {Math.abs(trend.delta).toFixed(1)}pp vs {trend.label}
          </span>
        )}
      </div>
    </div>
  )
}

// Hero balance card. "Net worth" is the netted figure (cash minus card/loan
// debt), shown large; "Cash" (bank + cash accounts) and "Owed" (liability
// magnitudes) break it apart below so card debt no longer silently nets away
// against cash in a single number.
function BalanceCard({
  netWorth,
  cash,
  owed,
  totalEarmarked = 0,
  availableCash = 0,
  isOvercommitted = false,
}: {
  netWorth: number
  cash: number
  owed: number
  totalEarmarked?: number
  availableCash?: number
  isOvercommitted?: boolean
}) {
  const [hidden, setHidden] = useState(false)
  const [displayed, setDisplayed] = useState(0)
  useEffect(() => { setDisplayed(netWorth) }, [netWorth])

  const money = (n: number) => `₹${Math.abs(n).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`

  return (
    <div className="kk-card">
      <div className="flex items-center justify-between">
        <p className="kk-label">Net Worth</p>
        <Button variant="unstyled"
          onClick={() => setHidden((h) => !h)}
          className="text-fg-faint hover:text-fg transition-colors"
          aria-label={hidden ? 'Show balance' : 'Hide balance'}
        >
          {hidden ? (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.477 10.49A3 3 0 0013.5 13.5M6.228 6.228A10.451 10.451 0 003 12c1.657 3.878 5.523 6.5 9 6.5a10.42 10.42 0 004.592-1.054M9.75 4.562A10.44 10.44 0 0112 4.5c3.477 0 7.343 2.622 9 6.5a10.45 10.45 0 01-1.777 2.82" />
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.964-7.178z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          )}
        </Button>
      </div>
      {hidden ? (
        <p className="text-2xl font-bold text-fg mt-2 kk-mono tracking-widest select-none">••••••</p>
      ) : (
        <NumberFlow
          value={displayed}
          format={INR_FORMAT}
          className="text-2xl font-bold text-fg mt-2 kk-mono block"
        />
      )}
      {hidden ? (
        <p className="text-xs text-fg-faint mt-1 min-h-[1.25rem]">cash & debt hidden</p>
      ) : (
        <div className="space-y-1 mt-1 min-h-[1.25rem] text-xs">
          <div className="flex items-center gap-3">
            <span className="text-fg-faint">Cash <span className="text-fg-dim kk-mono">{money(cash)}</span></span>
            {owed !== 0 && (
              <span className="text-fg-faint">Owed <span className="text-negative-dim kk-mono">{money(owed)}</span></span>
            )}
          </div>
          {totalEarmarked > 0 && (
            <div className="flex items-center gap-1.5 text-[11px] text-fg-faint pt-1 border-t border-border/40">
              {isOvercommitted && <span title="Earmarks exceed cash in hand" className="text-negative">⚠️</span>}
              <Link to="/earmarks" className="hover:text-accent transition-colors flex items-center gap-1">
                <span><span className="kk-mono text-fg-muted">{money(totalEarmarked)}</span> earmarked</span>
                <span>·</span>
                <span><span className={`kk-mono ${isOvercommitted ? 'text-negative' : 'text-positive-dim'}`}>{money(availableCash)}</span> available</span>
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// Account balances reflect the end of the selected period — or "now" if that
// period is still in progress (period_end is in the future). Label it "today"
// in that case rather than a misleading future date.
function asOfLabel(periodEndDateStr: string): string {
  const end = new Date(`${periodEndDateStr}T00:00:00`)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  if (end >= today) return 'today'
  return end.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

// ── Main page ────────────────────────────────────────────────────────────────

export default function Dashboard() {
  const { dashboardParams, label, rangeStart, rangeEndExclusive } = usePeriod()
  const { data, isLoading, isFetching, isError } = useGetDashboard({
    ...dashboardParams,
    start_date: rangeStart,
    end_date: rangeEndExclusive,
  })

  if (isLoading) return <DashboardSkeleton />
  if (isError || !data) {
    return (
      <div className="p-6 text-center text-negative-dim">Failed to load dashboard. Please refresh.</div>
    )
  }

  const inflow = parseFloat(data.inflow)
  const outflow = parseFloat(data.outflow)
  const netWorth = parseFloat(data.total_balance)
  // Cash = liquid (bank + cash) accounts; Owed = magnitude of card/loan debt.
  // A liability's balance is negative when in debt, so -Σ(liability balances)
  // is the amount owed (a rare net card credit makes it negative → shown 0).
  const cash = data.account_balances
    .filter(a => !isLiability(a.type))
    .reduce((s, a) => s + parseFloat(a.balance), 0)
  const owed = Math.max(
    0,
    -data.account_balances
      .filter(a => isLiability(a.type))
      .reduce((s, a) => s + parseFloat(a.balance), 0),
  )

  const savingsRateDelta =
    data.savings_rate != null && data.prev_savings_rate != null
      ? data.savings_rate - data.prev_savings_rate
      : null

  const totalEarmarked = parseFloat(data.total_earmarked || '0')
  const availableCash = parseFloat(data.available_cash || '0')
  const isOvercommitted = !!data.is_overcommitted

  return (
    <div className={`p-4 md:p-6 space-y-6 max-w-5xl mx-auto transition-opacity duration-200 ${isFetching ? 'opacity-50' : 'opacity-100'}`}>

      {/* Row 1 — summary stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <BalanceCard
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
          {data.recent_transactions.length === 0 ? (
            <p className="text-sm text-fg-muted">No transactions yet.</p>
          ) : (
            <div className="divide-y divide-border">
              {data.recent_transactions.map((t) => {
                const dateStr = new Date(t.transacted_at).toLocaleDateString('en-IN', {
                  day: '2-digit', month: 'short',
                })
                return (
                  <div key={t.id} className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-fg truncate">{t.description ?? t.type}</p>
                      <p className="text-xs text-fg-faint">{dateStr}</p>
                    </div>
                    <span className={`text-sm font-semibold shrink-0 ml-4 kk-mono ${
                      t.type === 'income' || t.type === 'opening_balance' ? 'text-positive-dim'
                        : t.type === 'transfer' ? 'text-accent'
                        : 'text-fg-dim'
                    }`}>
                      {t.type === 'income' || t.type === 'opening_balance' ? '+' : t.type === 'expense' ? '−' : '↔'}
                      ₹{parseFloat(t.amount).toLocaleString('en-IN')}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </Section>

        <Section title="Budgets" linkTo="/budgets">
          {data.budgets_summary.length === 0 ? (
            <p className="text-sm text-fg-muted">No active budgets.</p>
          ) : (
            <div className="space-y-4">
              {data.budgets_summary.map((b) => (
                <BudgetProgressCard key={b.id} budget={b} />
              ))}
            </div>
          )}
        </Section>
      </div>

      {/* Row 3 — savings goals + pending splits */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Section title="Savings Goals" linkTo="/piggy-banks">
          {data.piggy_banks_summary.length === 0 ? (
            <p className="text-sm text-fg-muted">No savings goals yet.</p>
          ) : (
            <div className="space-y-4">
              {data.piggy_banks_summary.map((p) => (
                <Link
                  key={p.id}
                  to="/piggy-banks/$piggyId"
                  params={{ piggyId: p.id }}
                  className="block hover:opacity-80 transition-opacity"
                >
                  <PiggyBankProgressRing piggyBank={p} />
                </Link>
              ))}
            </div>
          )}
        </Section>

        <Section title="Pending Splits">
          {data.pending_splits_summary.count === 0 ? (
            <p className="text-sm text-fg-muted">No pending splits.</p>
          ) : (
            <div>
              <p className="text-sm text-fg-dim mb-3">
                <span className="font-semibold text-fg">{data.pending_splits_summary.count}</span> pending &mdash;
                {' '}₹{parseFloat(data.pending_splits_summary.total_owed).toLocaleString('en-IN')} owed total
              </p>
              <div className="space-y-2">
                {data.pending_splits_summary.by_payee.map((p, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span className="text-fg-dim">{p.payee_name ?? 'Unknown'}</span>
                    <span className="font-medium text-fg kk-mono">
                      ₹{parseFloat(p.total).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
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
        {data.account_balances.length === 0 ? (
          <p className="text-sm text-fg-muted">No accounts yet.</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {data.account_balances.map(a => {
              const disp = formatAccountBalance(parseFloat(a.balance), a.type)
              return (
              <div key={a.id} className="kk-card py-3 px-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <p className="text-xs text-fg-faint truncate">{a.name}</p>
                    {a.earmark_names && a.earmark_names.length > 0 && (
                      <Link
                        to="/earmarks"
                        className="text-[10px] px-1.5 py-0.5 rounded bg-surface-2 text-accent hover:bg-accent/10 transition-colors flex items-center gap-1 shrink-0"
                        title={`Tagged in: ${a.earmark_names.join(', ')}`}
                      >
                        🏷️ {a.earmark_names.length}
                      </Link>
                    )}
                  </div>
                  <p className={`text-base font-bold kk-mono mt-1 ${TONE_CLASS[disp.tone]}`}>
                    ₹{disp.label}
                  </p>
                </div>
                {a.earmark_names && a.earmark_names.length > 0 && (
                  <p className="text-[11px] text-fg-faint truncate mt-1.5 pt-1 border-t border-border/40">
                    {a.earmark_names.join(', ')}
                  </p>
                )}
              </div>
            )})}
          </div>
        )}
      </Section>

    </div>
  )
}
