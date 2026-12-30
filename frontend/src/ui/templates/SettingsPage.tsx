import type { ReactNode } from 'react'
import { PageFrame, type PageFrameProps } from './PageFrame'

interface SettingsPageProps extends PageFrameProps {
  heading: ReactNode
}

export function SettingsPage({ heading, children, ...frame }: SettingsPageProps) {
  return <PageFrame {...frame} kind="settings">{heading}{children}</PageFrame>
}
