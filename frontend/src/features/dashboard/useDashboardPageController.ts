import { useEffect, useState } from 'react'
import { useGetDashboard } from '../../api/dashboard'
import { usePeriod } from '../../lib/period-context'
import { getDashboardSummary, type DashboardViewProps } from './dashboardModel'

export function useDashboardPageController(): DashboardPageState {
  const [balanceHidden, setBalanceHidden] = useState(false)
  const { dashboardParams, label, rangeStart, rangeEndExclusive } = usePeriod()
  const { data, isLoading, isFetching, isError } = useGetDashboard({
    ...dashboardParams,
    start_date: rangeStart,
    end_date: rangeEndExclusive,
  })

  useEffect(() => {
    if (isLoading || isError || !data) setBalanceHidden(false)
  }, [isLoading, isError, data])

  if (isLoading) return { status: 'loading' }
  if (isError || !data) return { status: 'error' }

  return {
    status: 'ready',
    model: {
      data, summary: getDashboardSummary(data), label, dashboardParams, isFetching,
      balanceHidden, onToggleBalance: () => setBalanceHidden(hidden => !hidden),
    },
  }
}

export type DashboardPageState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; model: DashboardViewProps }
