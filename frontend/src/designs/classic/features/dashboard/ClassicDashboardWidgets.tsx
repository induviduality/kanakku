import { Link } from '@tanstack/react-router'
import BudgetProgressCard from '../../../../components/dashboard/BudgetProgressCard'
import PiggyBankProgressRing from '../../../../components/dashboard/PiggyBankProgressRing'
import { formatAccountBalance,TONE_CLASS } from '../../../../lib/balance'

import type { AccountBalancesProps,BudgetSummaryListProps,PendingSplitsProps,RecentTransactionsProps,SavingsGoalListProps } from '../../../../features/dashboard/DashboardWidgets'

export function ClassicRecentTransactions({ items }: RecentTransactionsProps) {
  return (
    items.length === 0 ? (
      <p className="text-sm text-fg-muted">No transactions yet.</p>
    ) : (
      <div className="divide-y divide-border">
        {items.map((t) => {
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
    )
  )
}

export function ClassicBudgetSummaryList({ items }: BudgetSummaryListProps) {
  return (
    items.length === 0 ? (
      <p className="text-sm text-fg-muted">No active budgets.</p>
    ) : (
      <div className="space-y-4">
        {items.map((b) => (
          <BudgetProgressCard key={b.id} budget={b} />
        ))}
      </div>
    )
  )
}

export function ClassicSavingsGoalList({ items }: SavingsGoalListProps) {
  return (
    items.length === 0 ? (
      <p className="text-sm text-fg-muted">No savings goals yet.</p>
    ) : (
      <div className="space-y-4">
        {items.map((p) => (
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
    )
  )
}

export function ClassicPendingSplits({ items }: PendingSplitsProps) {
  return (
    items.count === 0 ? (
      <p className="text-sm text-fg-muted">No pending splits.</p>
    ) : (
      <div>
        <p className="text-sm text-fg-dim mb-3">
          <span className="font-semibold text-fg">{items.count}</span> pending &mdash;
          {' '}₹{parseFloat(items.total_owed).toLocaleString('en-IN')} owed total
        </p>
        <div className="space-y-2">
          {items.by_payee.map((p, i) => (
            <div key={i} className="flex justify-between text-sm">
              <span className="text-fg-dim">{p.payee_name ?? 'Unknown'}</span>
              <span className="font-medium text-fg kk-mono">
                ₹{parseFloat(p.total).toLocaleString('en-IN')}
              </span>
            </div>
          ))}
        </div>
      </div>
    )
  )
}

export function ClassicAccountBalances({ items }: AccountBalancesProps) {
  return (
    items.length === 0 ? (
      <p className="text-sm text-fg-muted">No accounts yet.</p>
    ) : (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {items.map(a => {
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
    )
  )
}
