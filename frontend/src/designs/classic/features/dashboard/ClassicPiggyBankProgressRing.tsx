import { ProgressRing } from '../../../../ui/atoms/ProgressRing'

import type { PiggyBankProgressRingProps } from '../../../../components/dashboard/PiggyBankProgressRing'

export function ClassicPiggyBankProgressRing({ piggyBank }: PiggyBankProgressRingProps) {
  return (
    <div className="flex items-center gap-3">
      <ProgressRing pct={piggyBank.progress_pct} variant="dashboard-goal" completed={piggyBank.is_completed} />
      <div className="min-w-0">
        <p className="text-sm font-medium text-fg truncate">{piggyBank.name}</p>
        <p className="text-xs text-fg-muted kk-mono">
          ₹{parseFloat(piggyBank.current_amount).toLocaleString('en-IN')} / ₹{parseFloat(piggyBank.target_amount).toLocaleString('en-IN')}
        </p>
        {piggyBank.is_completed && (
          <span className="text-xs font-medium text-positive-dim">Completed ✓</span>
        )}
      </div>
    </div>
  )
}
