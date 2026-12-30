import type { ReactNode } from 'react'
import { PageFrame, type PageFrameProps } from './PageFrame'

interface CollectionPageProps extends PageFrameProps {
  header: ReactNode
  summary?: ReactNode
  toolbar?: ReactNode
  pagination?: ReactNode
}

export function CollectionPage({ header, summary, toolbar, pagination, children, ...frame }: CollectionPageProps) {
  return (
    <PageFrame {...frame} kind="collection">
      {header}
      {summary}
      {toolbar}
      {children}
      {pagination}
    </PageFrame>
  )
}
