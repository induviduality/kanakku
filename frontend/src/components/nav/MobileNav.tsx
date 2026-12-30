import { useMobileNavController } from '../../features/navigation/useMobileNavController'
import * as Dialog from '@radix-ui/react-dialog'
import { Link } from '@tanstack/react-router'
import type { MobileNavModel } from '../../features/navigation/useMobileNavController'
import { Button } from '../../ui/atoms/Button'

export default function MobileNav() {
  const model = useMobileNavController()

  return <MobileNavContent {...model} />
}

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: HomeIcon },
  { to: '/transactions', label: 'Transactions', icon: ListIcon },
  { to: '/budgets', label: 'Budgets', icon: PieIcon },
]

function HomeIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    </svg>
  )
}

function ListIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
    </svg>
  )
}

function PieIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
    </svg>
  )
}

function PlusIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
    </svg>
  )
}

function MenuIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  )
}

function LogoutIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
  )
}

function MobileNavContent({
  handleLogout,
  isActive,
  setMoreOpen,
  moreOpen,
  MORE_LINKS,
  logoutPending,
}: MobileNavModel) {

  return (
    <>
      <nav
        aria-label="Mobile navigation"
        className="mobile-nav-mobile-navigation"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="mobile-nav-row">
          {NAV_ITEMS.slice(0, 2).map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              aria-label={label}
              className="mobile-nav-action" data-active={isActive(to)} aria-current={isActive(to) ? "page" : undefined}
            >
              <Icon />
              <span>{label}</span>
            </Link>
          ))}

          {/* FAB — Add transaction */}
          <Link
            to="/transactions/new"
            aria-label="Add transaction"
            className="mobile-nav-add-transaction"
          >
            <PlusIcon />
          </Link>

          {NAV_ITEMS.slice(2).map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              aria-label={label}
              className="mobile-nav-action" data-active={isActive(to)} aria-current={isActive(to) ? "page" : undefined}
            >
              <Icon />
              <span>{label}</span>
            </Link>
          ))}

          {/* More */}
          <Button variant="unstyled"
            type="button"
            aria-label="More navigation options"
            onClick={() => setMoreOpen(true)}
            className="mobile-nav-more-navigation-options"
          >
            <MenuIcon />
            <span>More</span>
          </Button>
        </div>
      </nav>

      {/* More sheet */}
      <Dialog.Root open={moreOpen} onOpenChange={setMoreOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="mobile-nav-overlay" />
          <Dialog.Content
            aria-label="More links"
            className="mobile-nav-more-links"
          >
            <Dialog.Title className="mobile-nav-heading">
              More
            </Dialog.Title>
            <div className="mobile-nav-grid">
              {MORE_LINKS.map(({ to, label }) => (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setMoreOpen(false)}
                  className="mobile-nav-more-link"
                >
                  {label}
                </Link>
              ))}
            </div>

            <Button variant="unstyled"
              type="button"
              onClick={handleLogout}
              disabled={logoutPending}
              className="mobile-nav-logout"
            >
              <LogoutIcon />
              {logoutPending ? 'Signing out…' : 'Log out'}
            </Button>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  )
}
