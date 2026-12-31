import type { SubscriptionStatus } from '../../api/subscriptions'

export type SubscriptionStatusBadgeProps = { status: SubscriptionStatus | null; variant?: 'list' | 'detail' }

export function SubscriptionStatusBadge({ status, variant = 'list' }: SubscriptionStatusBadgeProps) {
  if (!status) return null
  return <span className="subscription-status" data-variant={variant} data-status={status} aria-label={`status: ${status}`}>{status.replace('_', ' ')}</span>
}
