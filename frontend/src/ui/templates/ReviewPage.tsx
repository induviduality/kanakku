import type { ReactNode } from 'react'
import { PageFrame, type PageFrameProps } from './PageFrame'

interface ReviewPageProps extends PageFrameProps {
  header: ReactNode
  controls?: ReactNode
}

export function ReviewPage({ header, controls, children, ...frame }: ReviewPageProps) {
  return <PageFrame {...frame} kind="review">{header}{controls}{children}</PageFrame>
}
