import type { ComponentType } from 'react'
import type { DashboardViewProps } from '../features/dashboard/dashboardModel'

export interface Design {
  id: string
  Backdrop: ComponentType
  Dashboard: ComponentType<DashboardViewProps>
  DashboardSkeleton: ComponentType
  DashboardError: ComponentType
}
