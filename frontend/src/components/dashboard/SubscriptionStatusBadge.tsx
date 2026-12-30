import { Badge, type BadgeTone } from '../../ui/atoms/Badge'
import type { ActiveSubscriptionItem } from '../../api/dashboard'

export interface DashboardSubscriptionStatusBadgeProps {
  subscription: ActiveSubscriptionItem
}

const STATUS_TONES: Record<string, BadgeTone> = {
  upcoming: 'positive',
  due_soon: 'warning',
  overdue: 'negative',
}

const STATUS_LABEL: Record<string, string> = {
  upcoming: 'Upcoming',
  due_soon: 'Due soon',
  overdue: 'Overdue',
}

export default function SubscriptionStatusBadge({ subscription }: DashboardSubscriptionStatusBadgeProps) {
  const tone = STATUS_TONES[subscription.status] ?? STATUS_TONES.upcoming
  const label = STATUS_LABEL[subscription.status] ?? subscription.status

  return (
    <Badge
      aria-label={`status: ${subscription.status}`}
      tone={tone}
    >
      {label}
    </Badge>
  )
}
