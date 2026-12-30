import { Card } from '../../ui/components/Card'
import type { AccountBalanceItem, BudgetSummaryItem, PendingSplitsSummary, PiggyBankSummaryItem, RecentTransaction } from '../../api/dashboard'
import { Link } from '@tanstack/react-router'
import BudgetProgressCard from './BudgetProgressCard'
import PiggyBankProgressRing from './PiggyBankProgressRing'
import { formatAccountBalance } from '../../lib/balance'

export type RecentTransactionsProps = { items: RecentTransaction[] }

export type BudgetSummaryListProps = { items: BudgetSummaryItem[] }

export type SavingsGoalListProps = { items: PiggyBankSummaryItem[] }

export type PendingSplitsProps = { items: PendingSplitsSummary }

export type AccountBalancesProps = { items: AccountBalanceItem[] }

export function RecentTransactions({ items }: RecentTransactionsProps) {
  return (
    items.length === 0 ? (
      <p className="muted-body">No transactions yet.</p>
    ) : (
      <div className="recent-transactions-content">
        {items.map((t) => {
          const dateStr = new Date(t.transacted_at).toLocaleDateString('en-IN', {
            day: '2-digit', month: 'short',
          })
          return (
            <div key={t.id} className="recent-transactions-heading-row">
              <div className="recent-transactions-content-layout">
                <p className="row-title">{t.description ?? t.type}</p>
                <p className="faint-caption">{dateStr}</p>
              </div>
              <span className={`numeric-text recent-transactions-text ${t.type === 'income' || t.type === 'opening_balance' ? "positive-text" : t.type === 'transfer' ? "recent-transactions-text-active" : "recent-transactions-text-inactive"}`}>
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

export function BudgetSummaryList({ items }: BudgetSummaryListProps) {
  return (
    items.length === 0 ? (
      <p className="muted-body">No active budgets.</p>
    ) : (
      <div className="form-stack">
        {items.map((b) => (
          <BudgetProgressCard key={b.id} budget={b} />
        ))}
      </div>
    )
  )
}

export function SavingsGoalList({ items }: SavingsGoalListProps) {
  return (
    items.length === 0 ? (
      <p className="muted-body">No savings goals yet.</p>
    ) : (
      <div className="form-stack">
        {items.map((p) => (
          <Link
            key={p.id}
            to="/piggy-banks/$piggyId"
            params={{ piggyId: p.id }}
            className="savings-goal-list-action"
          >
            <PiggyBankProgressRing piggyBank={p} />
          </Link>
        ))}
      </div>
    )
  )
}

export function PendingSplits({ items }: PendingSplitsProps) {
  return (
    items.count === 0 ? (
      <p className="muted-body">No pending splits.</p>
    ) : (
      <div>
        <p className="pending-splits-text">
          <span className="pending-splits-text-strong">{items.count}</span> pending &mdash;
          {' '}₹{parseFloat(items.total_owed).toLocaleString('en-IN')} owed total
        </p>
        <div className="compact-stack">
          {items.by_payee.map((p, i) => (
            <div key={i} className="pending-splits-heading-row">
              <span className="pending-splits-text-layout">{p.payee_name ?? 'Unknown'}</span>
              <span className="numeric-text content-title">
                ₹{parseFloat(p.total).toLocaleString('en-IN')}
              </span>
            </div>
          ))}
        </div>
      </div>
    )
  )
}

export function AccountBalances({ items }: AccountBalancesProps) {
  return (
    items.length === 0 ? (
      <p className="muted-body">No accounts yet.</p>
    ) : (
      <div className="account-balances-grid">
        {items.map(a => {
          const disp = formatAccountBalance(parseFloat(a.balance), a.type)
          return (
          <Card key={a.id} className="account-balances-heading-row" variant="interactive">
            <div>
              <div className="account-balances-heading-row-centered-compact">
                <p className="account-balances-caption">{a.name}</p>
                {a.earmark_names && a.earmark_names.length > 0 && (
                  <Link
                    to="/earmarks"
                    className="account-balances-action"
                    title={`Tagged in: ${a.earmark_names.join(', ')}`}
                  >
                    🏷️ {a.earmark_names.length}
                  </Link>
                )}
              </div>
              <p className="numeric-text balance-value account-balances-title" data-tone={disp.tone}>
                ₹{disp.label}
              </p>
            </div>
            {a.earmark_names && a.earmark_names.length > 0 && (
              <p className="account-balances-earmarks">
                {a.earmark_names.join(', ')}
              </p>
            )}
          </Card>
        )})}
      </div>
    )
  )
}
