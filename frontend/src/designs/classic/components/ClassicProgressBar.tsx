
import type { ProgressBarProps } from '../../../ui/atoms/ProgressBar'

export function ClassicProgressBar({ percent, label, trackClassName, fillClassName }: ProgressBarProps) {
  return (
    <div className={trackClassName} aria-label={label}>
      <div className={fillClassName} style={{ width: `${percent}%` }} />
    </div>
  )
}
