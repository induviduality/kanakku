import type { ReactNode, Ref } from 'react'

export interface PageFrameProps {
  as?: 'main' | 'div'
  className: string
  mainRef?: Ref<HTMLElement>
  children: ReactNode
}

export function PageFrame({ as = 'main', className, mainRef, children }: PageFrameProps) {
  return as === 'main'
    ? <main className={className} ref={mainRef}>{children}</main>
    : <div className={className}>{children}</div>
}
