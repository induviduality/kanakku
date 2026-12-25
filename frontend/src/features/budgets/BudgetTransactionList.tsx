import type { BudgetTransactionItem } from '../../api/budgets'
import type { Transaction } from '../../api/transactions'
import { Button } from '../../ui/atoms/Button'
import { Money } from '../../ui/atoms/Money'
import { toTransaction } from './budgetTransaction'

export function BudgetTransactionList({ items, onSelect, variant = 'page' }: { items: BudgetTransactionItem[]; onSelect: (transaction: Transaction) => void; variant?: 'page' | 'drawer' }) {
  if (variant === 'drawer') {
    return (
      <div className="kk-panel p-0 overflow-hidden">
        {items.map((t, i) => (
          <Button variant="unstyled" key={t.id} type="button" onClick={() => onSelect(toTransaction(t))} className={`w-full flex items-center justify-between px-4 py-3 gap-3 text-left hover:bg-surface-2/60 transition-colors ${i < items.length - 1 ? 'border-b border-border' : ''}`}>
            <div className="min-w-0">
              <p className="text-sm font-medium text-fg truncate">{t.description ?? t.type}</p>
              <p className="text-xs text-fg-faint mt-0.5">
                {new Date(t.transacted_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                {' · '}
                <span className={t.link_type === 'explicit' ? 'text-accent' : 'text-fg-faint'}>{t.link_type === 'explicit' ? 'explicit' : 'category'}</span>
              </p>
            </div>
            <Money className="text-sm font-semibold text-fg kk-mono shrink-0" prefix="₹" value={parseFloat(t.amount)} />
          </Button>
        ))}
      </div>
    )
  }

  return (
    <div className="kk-card p-0 overflow-hidden divide-y divide-border/50">
      {items.map(t => (
        <div key={t.id} role="button" tabIndex={0} onClick={() => onSelect(toTransaction(t))} onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && onSelect(toTransaction(t))} className="flex items-center justify-between px-4 py-3 hover:bg-surface-2/50 cursor-pointer transition-colors">
          <div className="min-w-0">
            <p className="text-sm font-medium text-fg truncate">{t.description ?? t.type}</p>
            <p className="text-xs text-fg-faint">{new Date(t.transacted_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            {t.link_type === 'explicit' ? <span className="kk-chip kk-chip-accent">explicit</span> : <span className="kk-chip kk-chip-neutral">category match</span>}
            <Money className="text-sm font-semibold text-fg kk-mono" prefix="₹" value={parseFloat(t.amount)} />
          </div>
        </div>
      ))}
    </div>
  )
}
