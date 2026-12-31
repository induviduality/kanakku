import type { PiggyBankSummaryItem } from '../../api/dashboard'
import { ProgressRing } from '../../ui/atoms/ProgressRing'

export type PiggyBankProgressRingProps = { piggyBank: PiggyBankSummaryItem }

export default function PiggyBankProgressRing({ piggyBank }: PiggyBankProgressRingProps) {
  return (
    <div className="inline-content-regular">
      <ProgressRing pct={piggyBank.progress_pct} variant="dashboard-goal" completed={piggyBank.is_completed} />
      <div className="piggy-bank-progress-ring-content">
        <p className="row-title">{piggyBank.name}</p>
        <p className="numeric-text muted-caption">
          ₹{parseFloat(piggyBank.current_amount).toLocaleString('en-IN')} / ₹{parseFloat(piggyBank.target_amount).toLocaleString('en-IN')}
        </p>
        {piggyBank.is_completed && (
          <span className="piggy-bank-progress-ring-caption">Completed ✓</span>
        )}
      </div>
    </div>
  )
}
