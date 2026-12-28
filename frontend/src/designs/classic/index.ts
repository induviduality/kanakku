import type { Design } from '../types'
import { ClassicBackdrop, ClassicLayout } from './layouts/ClassicLayout'
import { ClassicDashboard, DashboardSkeleton } from './layouts/ClassicDashboard'

export const classicDesign: Design = {
  id: 'classic',
  Layout: ClassicLayout,
  Backdrop: ClassicBackdrop,
  Dashboard: ClassicDashboard,
  DashboardSkeleton,
}
