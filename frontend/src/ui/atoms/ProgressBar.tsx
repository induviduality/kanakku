

export interface ProgressBarProps {
  percent: number
  label: string
  trackClassName: string
  fillClassName: string
}

export function ProgressBar({ percent, label, trackClassName, fillClassName }: ProgressBarProps) {
  return (
    <div className={trackClassName} aria-label={label}>
      <div className={fillClassName} style={{ width: `${percent}%` }} />
    </div>
  )
}
