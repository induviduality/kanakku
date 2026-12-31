import { useEffect, useState } from 'react'

export type RingVariant = 'goal' | 'goal-drawer' | 'dashboard-goal' | 'budget'

export type ProgressRingProps = {
  pct: number
  variant?: RingVariant
  completed?: boolean
}

const geometry = {
  goal: { size: 88, radius: 36, stroke: 8 },
  'goal-drawer': { size: 88, radius: 36, stroke: 8 },
  'dashboard-goal': { size: 64, radius: 28, stroke: 6 },
  budget: { size: 120, radius: 50, stroke: 9 },
} as const

export function ProgressRing({ pct, variant = 'goal', completed }: ProgressRingProps) {
  const { size, radius, stroke } = geometry[variant]
  const center = size / 2
  const circumference = 2 * Math.PI * radius
  const clamped = variant === 'budget' ? Math.min(pct, 100) : Math.min(100, Math.max(0, pct))
  const offset = circumference * (1 - clamped / 100)
  const [animatedOffset, setAnimatedOffset] = useState(circumference)

  useEffect(() => {
    if (variant === 'budget') return
    const id = requestAnimationFrame(() => setAnimatedOffset(offset))
    return () => cancelAnimationFrame(id)
  }, [offset, variant])

  const tone = variant === 'budget'
    ? clamped >= 90 ? 'negative' : clamped >= 70 ? 'warning' : 'positive'
    : (completed ?? clamped >= 100) ? 'positive'
      : variant === 'goal-drawer' && clamped >= 70 ? 'warning' : 'accent'
  const showLabel = variant === 'goal' || variant === 'dashboard-goal'
  return (
    <svg
      width={variant === 'budget' ? undefined : size}
      height={variant === 'budget' ? undefined : size}
      viewBox={`0 0 ${size} ${size}`}
      className="progress-ring" data-variant={variant}
      fill={variant === 'budget' ? 'none' : undefined}
      role={variant === 'goal' ? 'img' : undefined}
      aria-label={showLabel ? `${clamped.toFixed(0)}% progress` : undefined}
    >
      <circle cx={center} cy={center} r={radius} fill="none" className="progress-ring-track" data-label={showLabel} strokeWidth={stroke} />
      <circle
        cx={center}
        cy={center}
        r={radius}
        fill="none"
        className="progress-ring-fill" data-tone={tone}
        strokeWidth={stroke}
        strokeDasharray={circumference}
        strokeDashoffset={variant === 'budget' ? offset : animatedOffset}
        strokeLinecap="round"
        transform={showLabel ? `rotate(-90 ${center} ${center})` : undefined}

      />
      {showLabel && (
        <text x={center} y={variant === 'goal' ? 49 : 36} textAnchor="middle" fontSize={variant === 'goal' ? 14 : 12} fontWeight={variant === 'goal' ? 'bold' : '600'} className="progress-ring-label">
          {clamped.toFixed(0)}%
        </text>
      )}
    </svg>
  )
}
