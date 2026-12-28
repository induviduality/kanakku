import type { ComponentType, ReactNode } from 'react'
import type { DashboardViewProps } from '../features/dashboard/dashboardModel'

export interface LayoutProps {
  isGuest: boolean
  children: ReactNode
}

export interface Design {
  id: 'classic'
  Layout: ComponentType<LayoutProps>
  Backdrop: ComponentType
  Dashboard: ComponentType<DashboardViewProps>
  DashboardSkeleton: ComponentType
}
