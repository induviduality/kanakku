import type { ReactNode, Ref } from 'react'

export interface PageFrameProps {
  as?: 'main' | 'div'
  className?: string
  kind?: "collection" | "form" | "detail" | "review" | "settings"
  mainRef?: Ref<HTMLElement>
  children: ReactNode
}

export function PageFrame({ as = 'main', className, kind, mainRef, children }: PageFrameProps) {
  return as === 'main'
    ? <main className={["page-frame", className].filter(Boolean).join(" ")} data-page-kind={kind} ref={mainRef}>{children}</main>
    : <div className={["page-frame", className].filter(Boolean).join(" ")} data-page-kind={kind}>{children}</div>
}
