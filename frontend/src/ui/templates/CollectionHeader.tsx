import type { ReactNode } from 'react'

interface CollectionHeaderProps {
  title: ReactNode
  actions?: ReactNode
  variant?: 'standard' | 'compact' | 'budget' | 'wrap'
}

const classes = {
  standard: { row: 'flex items-center justify-between mb-6', title: 'text-2xl font-bold text-gray-900' },
  compact: { row: 'flex items-center justify-between mb-6', title: 'text-xl font-bold text-fg' },
  budget: { row: 'flex items-center justify-between mb-5', title: 'text-2xl font-bold text-gray-900' },
  wrap: { row: 'flex flex-wrap items-center justify-between gap-3 mb-4', title: 'text-2xl font-bold text-gray-900' },
} as const

export function CollectionHeader({ title, actions, variant = 'standard' }: CollectionHeaderProps) {
  return (
    <div className={classes[variant].row}>
      <h1 className={classes[variant].title}>{title}</h1>
      {actions}
    </div>
  )
}
