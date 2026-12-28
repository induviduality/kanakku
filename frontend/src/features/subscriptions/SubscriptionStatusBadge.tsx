import type { SubscriptionStatus } from '../../api/subscriptions';
import { ClassicSubscriptionStatusBadge } from '../../designs/classic/features/subscriptions/ClassicSubscriptionStatusBadge';
import { useDesign } from '../../designs/context';

export type SubscriptionStatusBadgeProps = { status: SubscriptionStatus | null; variant?: 'list' | 'detail' }

export function SubscriptionStatusBadge(props: SubscriptionStatusBadgeProps) {
  const { renderers } = useDesign()
  const View = renderers?.SubscriptionStatusBadge ?? ClassicSubscriptionStatusBadge
  return <View {...props} />
}
