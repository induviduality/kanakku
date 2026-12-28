import type { Design } from '../types'
import { ClassicBackdrop } from './layouts/ClassicLayout'
import { ClassicDashboard, DashboardSkeleton, DashboardError } from './layouts/ClassicDashboard'
import { classicStyles } from './styles/classes'

export const classicDesign: Design = {
  id: 'classic',
  styles: classicStyles,
  Backdrop: ClassicBackdrop,
  Dashboard: ClassicDashboard,
  DashboardSkeleton,
  DashboardError,
}
