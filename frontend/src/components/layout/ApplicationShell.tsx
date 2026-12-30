import type { ReactNode } from 'react'
import SideNav from '../nav/SideNav'
import TopNav from '../nav/TopNav'
import MobileNav from '../nav/MobileNav'

/** Keep the routed subtree mounted when the design changes. */
export function ApplicationShell({ isGuest, children }: { isGuest: boolean; children: ReactNode }) {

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
