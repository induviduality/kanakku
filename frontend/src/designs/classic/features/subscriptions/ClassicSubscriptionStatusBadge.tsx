import type { SubscriptionStatus } from '../../../../api/subscriptions'

import type { SubscriptionStatusBadgeProps } from '../../../../features/subscriptions/SubscriptionStatusBadge'

const statusStyles: Record<SubscriptionStatus, string> = {
  upcoming: 'bg-green-100 text-green-800',
  due_soon: 'bg-amber-100 text-amber-800',
  overdue: 'bg-red-100 text-red-800',
}

export function ClassicSubscriptionStatusBadge({ status, variant = 'list' }: SubscriptionStatusBadgeProps) {
  if (!status) return null
  const appearance = variant === 'list' ? 'inline-block rounded-full px-2 py-0.5 text-xs font-medium' : 'rounded-full px-3 py-1 text-sm font-medium'
  return <span className={`${appearance} ${statusStyles[status]}`} aria-label={`status: ${status}`}>{status.replace('_', ' ')}</span>
}
