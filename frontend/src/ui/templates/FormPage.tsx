import type { ReactNode } from 'react'
import { PageFrame, type PageFrameProps } from './PageFrame'

interface FormPageProps extends PageFrameProps {
  back?: ReactNode
  heading: ReactNode
}

export function FormPage({ back, heading, children, ...frame }: FormPageProps) {
  return <PageFrame {...frame}>{back}{heading}{children}</PageFrame>
}
