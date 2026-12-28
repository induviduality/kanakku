import type { LayoutProps } from './types'
import { useDesign } from './context'

/** Keep the routed subtree mounted when the design changes. */
export function ApplicationShell({ isGuest, children }: LayoutProps) {
  const { styles: { shell }, TopNav, SideNav, MobileNav } = useDesign()

  return (
    <div className={shell.root + (isGuest ? '' : shell.authenticated)}>
      {!isGuest && <TopNav />}
      <div className={shell.body}>
        {!isGuest && <SideNav />}
        <main className={shell.main}>
          {children}
        </main>
      </div>
      {!isGuest && <MobileNav />}
    </div>
  )
}
