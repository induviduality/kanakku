import { useTopNavController } from '../../features/navigation/useTopNavController'
import { Link } from '@tanstack/react-router'
import PeriodPicker from '../../ui/components/selection/PeriodPicker'
import ProfileMenu from './ProfileMenu'
import type { TopNavModel } from '../../features/navigation/useTopNavController'

export default function TopNav() {
  const model = useTopNavController()

  return <TopNavContent {...model} />
}

function TopNavContent({
  crumbs,
  selection,
  shortLabel,
  setSelection,
}: TopNavModel) {

  return (
    <header className="top-nav-row">

      {/* Brand — matches SideNav width on desktop */}
      <Link
        to="/"
        className="top-nav-home"
        aria-label="Home"
      >
        <span className="top-nav-title">
          கணக்கு.
        </span>
      </Link>

      {/* Mobile brand */}
      <Link to="/" className="top-nav-home-centered" aria-label="Home">
        <span className="top-nav-title-accent-large">கணக்கு.</span>
      </Link>

      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="top-nav-breadcrumb">
        {crumbs.length === 0 ? (
          <span className="top-nav-text">Dashboard</span>
        ) : (
          crumbs.map((crumb, i) => {
            const isLast = i === crumbs.length - 1
            return (
              <span key={i} className="top-nav-row-centered">
                {i > 0 && (
                  <svg className="top-nav-icon" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                )}
                {isLast || !crumb.href ? (
                  <span className="top-nav-content" data-current={isLast}>
                    {crumb.label}
                  </span>
                ) : (
                  <Link
                    to={crumb.href as any /* eslint-disable-line @typescript-eslint/no-explicit-any */}
                    className="top-nav-action"
                  >
                    {crumb.label}
                  </Link>
                )}
              </span>
            )
          })
        )}
      </nav>

      {/* Period picker */}
      <div className="top-nav-content-fixed">
        <PeriodPicker
          selection={selection}
          shortLabel={shortLabel}
          onChange={setSelection}
        />
      </div>

      {/* Profile menu — desktop only; mobile gets "Log out" in the More sheet instead */}
      <div className="top-nav-tools">
        <ProfileMenu />
      </div>
    </header>
  )
}
