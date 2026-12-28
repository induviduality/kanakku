import type { ReactNode } from 'react'

export interface CollectionHeaderProps {
  title: ReactNode
  actions?: ReactNode
  variant?: 'standard' | 'compact' | 'budget' | 'wrap'
}

export function CollectionHeader({ title, actions, variant = 'standard' }: CollectionHeaderProps) {
  return (
    <div className="collection-header" data-variant={variant}>
      <h1 className="collection-title">{title}</h1>
      {actions}
    </div>
  )
}
