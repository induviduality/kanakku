import SideNav from '../components/nav/SideNav'
import TopNav from '../components/nav/TopNav'
import MobileNav from '../components/MobileNav'
import type { LayoutProps } from './types'

/** Keep the routed subtree mounted when the design changes. */
export function ApplicationShell({ isGuest, children }: LayoutProps) {

  return (
    <div className="application-shell" data-guest={isGuest}>
      {!isGuest && <TopNav />}
      <div className="application-shell-body">
        {!isGuest && <SideNav />}
        <main className="application-shell-main">
          {children}
        </main>
      </div>
      {!isGuest && <MobileNav />}
    </div>
  )
}
