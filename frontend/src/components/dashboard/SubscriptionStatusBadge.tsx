import type { ActiveSubscriptionItem } from '../../api/dashboard'
import { useDesign } from '../../designs/context'
import { ClassicDashboardSubscriptionStatusBadge } from '../../designs/classic/features/dashboard/ClassicDashboardSubscriptionStatusBadge'

export interface DashboardSubscriptionStatusBadgeProps {
  subscription: ActiveSubscriptionItem
}

export default function SubscriptionStatusBadge(props: DashboardSubscriptionStatusBadgeProps) {
  const { renderers } = useDesign()
  const View = renderers?.DashboardSubscriptionStatusBadge ?? ClassicDashboardSubscriptionStatusBadge
  return <View {...props} />
}
