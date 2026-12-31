export type ProgressTone = 'positive' | 'warning' | 'negative' | 'accent'

export interface ProgressBarProps {
  percent: number
  label: string
  tone: ProgressTone
  variant?: 'list' | 'detail' | 'compact'
}

export function ProgressBar({ percent, label, tone, variant = 'list' }: ProgressBarProps) {
  return (
    <div className="progress-bar" data-variant={variant} aria-label={label}>
      <div className="progress-bar-fill" data-tone={tone} style={{ width: `${percent}%` }} />
    </div>
  )
}
