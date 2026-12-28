import { Link } from '@tanstack/react-router'
import { ProgressBar } from '../../../../ui/atoms/ProgressBar'

import type { BudgetProgressCardProps } from '../../../../components/dashboard/BudgetProgressCard'

export function ClassicBudgetProgressCard({ budget }: BudgetProgressCardProps) {
  const pct = Math.min(budget.percentage, 100)
  const tone = budget.status === 'over_budget' ? 'negative' : budget.status === 'warning' ? 'warning' : 'positive'
  const spent = parseFloat(budget.spent)
  const amount = parseFloat(budget.amount)

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between text-sm">
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
        <Link to={`/budgets/${budget.id}` as any} className="font-medium text-fg hover:text-accent truncate">
          {budget.name}
        </Link>
        <span
          aria-label={`budget status: ${budget.status}`}
          className={`kk-chip ${
            budget.status === 'over_budget'
              ? 'kk-chip-negative'
              : budget.status === 'warning'
                ? 'kk-chip-warning'
                : 'kk-chip-positive'
          }`}
        >
          {budget.status === 'over_budget' ? 'Over budget' : budget.status === 'warning' ? 'Warning' : 'On track'}
        </span>
      </div>
      <ProgressBar percent={pct} label="budget progress bar" tone={tone} variant="compact" />
      <div className="flex justify-between text-xs text-fg-muted">
        <span>₹{spent.toLocaleString('en-IN')} spent</span>
        <span>₹{amount.toLocaleString('en-IN')}</span>
      </div>
    </div>
  )
}
