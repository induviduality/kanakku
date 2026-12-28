import type { Dashboard } from '../../api/reports'
import { ClassicDashboardCard } from '../../designs/classic/features/reports/ClassicDashboardCard'
import { useDesign } from '../../designs/context'

export type DashboardCardProps = { dashboard: Dashboard; onDelete: () => void }

export function DashboardCard(props: DashboardCardProps) {
  const { renderers } = useDesign()
  const View = renderers?.DashboardCard ?? ClassicDashboardCard
  return <View {...props} />
}
