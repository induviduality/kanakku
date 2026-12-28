import type { ComponentType, ReactNode } from 'react'
import type { DashboardViewProps } from '../features/dashboard/dashboardModel'
import type { RendererMap } from './renderers'

export interface LayoutProps {
  isGuest: boolean
  children: ReactNode
}

export interface Design {
  id: string
  renderers?: Partial<RendererMap>
  Backdrop: ComponentType
  Dashboard: ComponentType<DashboardViewProps>
  DashboardSkeleton: ComponentType
  DashboardError: ComponentType
}
