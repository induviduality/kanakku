import type { Design } from '../types'
import { ClassicBackdrop } from './layouts/ClassicLayout'
import { ClassicDashboard, DashboardSkeleton } from './layouts/ClassicDashboard'
import { classicStyles } from './styles/classes'
import MobileNav from '../../components/MobileNav'
import TopNav from '../../components/nav/TopNav'
import SideNav from '../../components/nav/SideNav'

export const classicDesign: Design = {
  id: 'classic',
  styles: classicStyles,
  TopNav,
  SideNav,
  MobileNav,
  Backdrop: ClassicBackdrop,
  Dashboard: ClassicDashboard,
  DashboardSkeleton,
}
