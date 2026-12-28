import { useGetDashboard } from '../api/dashboard'
import { usePeriod } from '../lib/period-context'
import { useDesign } from '../designs/context'
import { getDashboardSummary } from '../features/dashboard/dashboardModel'

export default function Dashboard() {
  const { Dashboard: DashboardView, DashboardSkeleton } = useDesign()
  const { dashboardParams, label, rangeStart, rangeEndExclusive } = usePeriod()
  const { data, isLoading, isFetching, isError } = useGetDashboard({
    ...dashboardParams,
    start_date: rangeStart,
    end_date: rangeEndExclusive,
  })

  if (isLoading) return <DashboardSkeleton />
  if (isError || !data) {
    return <div className="p-6 text-center text-negative-dim">Failed to load dashboard. Please refresh.</div>
  }

  return <DashboardView data={data} summary={getDashboardSummary(data)} label={label} dashboardParams={dashboardParams} isFetching={isFetching} />
}
