import { useDesign } from '../designs/context'
import { useDashboardPageController } from '../features/dashboard/useDashboardPageController'

export default function Dashboard() {
  const { Dashboard: DashboardView, DashboardSkeleton, DashboardError } = useDesign()
  const state = useDashboardPageController()

  if (state.status === 'loading') return <DashboardSkeleton />
  if (state.status === 'error') return <DashboardError />
  return <DashboardView {...state.model} />
}
