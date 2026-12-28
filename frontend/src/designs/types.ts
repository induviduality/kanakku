import type { ComponentType, ReactNode } from 'react'
import type { DashboardViewProps } from '../features/dashboard/dashboardModel'
import type { DesignStyles } from './styles'
import type { RendererMap } from './renderers'

export interface LayoutProps {
  isGuest: boolean
  children: ReactNode
}

export interface Design {
  id: string
  styles: DesignStyles
  renderers?: Partial<RendererMap>
  TopNav: ComponentType
  SideNav: ComponentType
  MobileNav: ComponentType
  Backdrop: ComponentType
  Dashboard: ComponentType<DashboardViewProps>
  DashboardSkeleton: ComponentType
}
