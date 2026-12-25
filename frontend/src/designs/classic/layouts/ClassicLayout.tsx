import MobileNav from '../../../components/MobileNav'
import TopNav from '../../../components/nav/TopNav'
import SideNav from '../../../components/nav/SideNav'
import type { LayoutProps } from '../../types'

export function ClassicBackdrop() {
  return (
    <>
      <div className="kk-ambient" aria-hidden="true">
        <div className="kk-ambient-glow" />
        <div className="kk-ambient-glow kk-ambient-glow--b" />
      </div>
      <div className="kk-grain" aria-hidden="true" />
    </>
  )
}

export function ClassicLayout({ isGuest, children }: LayoutProps) {
  return (
    <div className={`relative z-[2] min-h-svh flex flex-col${isGuest ? '' : ' pb-14 md:pb-0'}`}>
      {!isGuest && <TopNav />}

      <div className="flex flex-1 min-h-0">
        {!isGuest && <SideNav />}
        <main className="flex-1 min-w-0 overflow-y-auto">
          {children}
        </main>
      </div>

      {!isGuest && <MobileNav />}
    </div>
  )
}
