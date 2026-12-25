import type { Design } from '../types'
import { ClassicBackdrop, ClassicLayout } from './layouts/ClassicLayout'

export const classicDesign: Design = {
  id: 'classic',
  Layout: ClassicLayout,
  Backdrop: ClassicBackdrop,
}
