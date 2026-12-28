import { Badge } from '../../ui/atoms/Badge'
import { Card } from '../../ui/components/Card'
import type { BudgetTransactionItem } from '../../api/budgets'
import type { Transaction } from '../../api/transactions'
import { toTransaction } from '../../features/budgets/budgetTransaction'
import { Button } from '../../ui/atoms/Button'
import { Money } from '../../ui/atoms/Money'

export type BudgetTransactionListProps = { items: BudgetTransactionItem[]; onSelect: (transaction: Transaction) => void; variant?: 'page' | 'drawer' }

export function BudgetTransactionList({ items, onSelect, variant = 'page' }: BudgetTransactionListProps) {
  if (variant === 'drawer') {
    return (
      <Card className="budget-transaction-list-scroll-area">
        {items.map((t, i) => (
          <Button variant="unstyled" key={t.id} type="button" onClick={() => onSelect(toTransaction(t))} className={`budget-transaction-list-action ${i < items.length - 1 ? "budget-transaction-list-action-active" : ""}`}>
            <div className="shrinkable-content">
              <p className="row-title">{t.description ?? t.type}</p>
              <p className="faint-caption-spaced">
                {new Date(t.transacted_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                {' · '}
                <span className={t.link_type === 'explicit' ? "budget-transaction-list-text-active" : "faint-text"}>{t.link_type === 'explicit' ? 'explicit' : 'category'}</span>
              </p>
            </div>
            <Money className="numeric-text budget-transaction-list-text" prefix="₹" value={parseFloat(t.amount)} />
          </Button>
        ))}
      </Card>
    )
  }

  return (
    <Card className="budget-transaction-list-card" variant="interactive">
      {items.map(t => (
        <div key={t.id} role="button" tabIndex={0} onClick={() => onSelect(toTransaction(t))} onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && onSelect(toTransaction(t))} className="budget-transaction-list-heading-row">
          <div className="shrinkable-content">
            <p className="row-title">{t.description ?? t.type}</p>
            <p className="faint-caption">{new Date(t.transacted_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
          </div>
          <div className="budget-transaction-list-row">
            {t.link_type === 'explicit' ? <Badge tone="accent">explicit</Badge> : <Badge tone="neutral">category match</Badge>}
            <Money className="numeric-text small-heading" prefix="₹" value={parseFloat(t.amount)} />
          </div>
        </div>
      ))}
    </Card>
  )
}
