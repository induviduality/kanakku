import type { Design } from '../types'
import { ClassicBackdrop } from './layouts/ClassicLayout'
import { ClassicDashboard, DashboardSkeleton, DashboardError } from './layouts/ClassicDashboard'

export const classicDesign: Design = {
  id: 'classic',
  Backdrop: ClassicBackdrop,
  Dashboard: ClassicDashboard,
  DashboardSkeleton,
  DashboardError,
}
