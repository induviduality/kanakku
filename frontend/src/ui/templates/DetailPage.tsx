import type { ReactNode } from 'react'
import { PageFrame, type PageFrameProps } from './PageFrame'

interface DetailPageProps extends PageFrameProps {
  back?: ReactNode
  heading: ReactNode
}

export function DetailPage({ back, heading, children, ...frame }: DetailPageProps) {
  return <PageFrame {...frame} kind="detail">{back}{heading}{children}</PageFrame>
}
