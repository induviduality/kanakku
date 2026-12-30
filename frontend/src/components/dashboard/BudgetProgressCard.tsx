import { Badge } from '../../ui/atoms/Badge'
import type { BudgetSummaryItem } from '../../api/dashboard'
import { Link } from '@tanstack/react-router'
import { ProgressBar } from '../../ui/atoms/ProgressBar'

export type BudgetProgressCardProps = { budget: BudgetSummaryItem }

export default function BudgetProgressCard({ budget }: BudgetProgressCardProps) {
  const pct = Math.min(budget.percentage, 100)
  const tone = budget.status === 'over_budget' ? 'negative' : budget.status === 'warning' ? 'warning' : 'positive'
  const spent = parseFloat(budget.spent)
  const amount = parseFloat(budget.amount)

  return (
    <div className="budget-progress-card-row">
      <div className="budget-progress-card-heading-row">
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
        <Link to={`/budgets/${budget.id}` as any} className="budget-progress-card-action">
          {budget.name}
        </Link>
        <Badge aria-label={`budget status: ${budget.status}`} tone={tone}>
          {budget.status === 'over_budget' ? 'Over budget' : budget.status === 'warning' ? 'Warning' : 'On track'}
        </Badge>
      </div>
      <ProgressBar percent={pct} label="budget progress bar" tone={tone} variant="compact" />
      <div className="budget-progress-card-heading-row-small">
        <span>₹{spent.toLocaleString('en-IN')} spent</span>
        <span>₹{amount.toLocaleString('en-IN')}</span>
      </div>
    </div>
  )
}
