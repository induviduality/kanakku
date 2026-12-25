import { useEffect, useState } from 'react'

type RingVariant = 'goal' | 'goal-drawer' | 'dashboard-goal' | 'budget'

const geometry = {
  goal: { size: 88, radius: 36, stroke: 8 },
  'goal-drawer': { size: 88, radius: 36, stroke: 8 },
  'dashboard-goal': { size: 64, radius: 28, stroke: 6 },
  budget: { size: 120, radius: 50, stroke: 9 },
} as const

export function ProgressRing({ pct, variant = 'goal', completed }: {
  pct: number
  variant?: RingVariant
  completed?: boolean
}) {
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

  const color = variant === 'budget'
    ? clamped >= 90 ? 'var(--kk-negative)' : clamped >= 70 ? 'var(--kk-warning)' : 'var(--kk-positive)'
    : (completed ?? clamped >= 100) ? 'var(--kk-positive)'
      : variant === 'goal-drawer' && clamped >= 70 ? 'var(--kk-warning)' : 'var(--kk-accent)'
  const showLabel = variant === 'goal' || variant === 'dashboard-goal'
  const className = variant === 'budget' ? 'w-full h-full -rotate-90'
    : variant === 'goal-drawer' ? 'rotate-[-90deg]'
      : variant === 'dashboard-goal' ? 'shrink-0' : undefined

  return (
    <svg
      width={variant === 'budget' ? undefined : size}
      height={variant === 'budget' ? undefined : size}
      viewBox={`0 0 ${size} ${size}`}
      className={className}
      fill={variant === 'budget' ? 'none' : undefined}
      role={variant === 'goal' ? 'img' : undefined}
      aria-label={showLabel ? `${clamped.toFixed(0)}% progress` : undefined}
    >
      <circle cx={center} cy={center} r={radius} fill="none" stroke={showLabel ? 'var(--kk-border-strong)' : 'rgba(255,255,255,0.06)'} strokeWidth={stroke} />
      <circle
        cx={center}
        cy={center}
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeDasharray={circumference}
        strokeDashoffset={variant === 'budget' ? offset : animatedOffset}
        strokeLinecap="round"
        transform={showLabel ? `rotate(-90 ${center} ${center})` : undefined}
        style={{ transition: variant === 'budget' ? 'stroke-dashoffset 0.6s cubic-bezier(0.4,0,0.2,1)' : 'stroke-dashoffset 1s cubic-bezier(0.22, 1, 0.36, 1)' }}
      />
      {showLabel && (
        <text x={center} y={variant === 'goal' ? 49 : 36} textAnchor="middle" fontSize={variant === 'goal' ? 14 : 12} fontWeight={variant === 'goal' ? 'bold' : '600'} fill="var(--kk-fg)" fontFamily="var(--kk-font-mono)">
          {clamped.toFixed(0)}%
        </text>
      )}
    </svg>
  )
}
