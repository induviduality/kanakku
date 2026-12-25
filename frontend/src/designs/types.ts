import type { ComponentType, ReactNode } from 'react'

export interface LayoutProps {
  isGuest: boolean
  children: ReactNode
}

export interface Design {
  id: 'classic'
  Layout: ComponentType<LayoutProps>
  Backdrop: ComponentType
}
