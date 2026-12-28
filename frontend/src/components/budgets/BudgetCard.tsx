import type { Budget } from '../../api/budgets'
import { Link } from '@tanstack/react-router'
import { Pencil, Trash2 } from 'lucide-react'
import { Button } from '../../ui/atoms/Button'
import { ProgressBar as ProgressMeter } from '../../ui/atoms/ProgressBar'
import { rruleLabel } from '../../lib/rrule'

function ProgressBar({ spent, amount }: { spent: number; amount: number }) {
  const pct   = amount > 0 ? Math.min(100, (spent / amount) * 100) : 0
  const tone = pct >= 90 ? 'negative' : pct >= 70 ? 'warning' : 'positive'
  return (
    <ProgressMeter percent={pct} label="budget progress" tone={tone} />
  )
}

export function BudgetCard({ b, onOpen, onDelete }: { b: Budget; onOpen: () => void; onDelete: () => void }) {
  const spent = parseFloat(b.current_spent) || 0
  const total = parseFloat(b.amount) || 0
  return (
    <div
        className="budgets-panel"
      onClick={() => onOpen()}
    >
      <div className="budgets-heading-row">
        <div>
          <p className="budgets-text">{b.name}</p>
          <p className="secondary-caption">
            {b.type === 'recurring'
              ? `Recurring${b.recurrence_rule ? ` · ${rruleLabel(b.recurrence_rule)}` : ''}`
              : 'Ad-hoc'}
            {!b.is_active && ' · Inactive'}
          </p>
        </div>
        <div className="compact-actions" onClick={e => e.stopPropagation()}>
          <Link
            to="/budgets/$budgetId/edit"
            params={{ budgetId: b.id }}
            className="action-icon-edit"
            title="Edit"
          >
            <Pencil className="icon-standard" />
          </Link>
          <Button variant="unstyled"
            onClick={() => onDelete()}
            className="action-icon-delete"
            title="Delete"
            aria-label={`Delete ${b.name}`}
          >
            <Trash2 className="icon-standard" />
          </Button>
        </div>
      </div>
      <ProgressBar spent={spent} amount={total} />
      <p className="budgets-caption">
        ₹{spent.toLocaleString('en-IN')} / ₹{total.toLocaleString('en-IN')}
      </p>
    </div>

  )
}
