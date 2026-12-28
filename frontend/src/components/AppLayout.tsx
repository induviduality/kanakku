import { Outlet, useRouterState } from '@tanstack/react-router'
import { useDesign } from '../designs/context'
import { ApplicationShell } from '../designs/ApplicationShell'
import AuthGuard from './AuthGuard'
import { PeriodProvider } from '../lib/period-context'
import { ToastProvider } from '../lib/toast'
import { useIdleLogout } from '../lib/useIdleLogout'

const GUEST_PATHS = ['/login', '/setup', '/accept-invite']

// Mounted only for authenticated routes — signs the user out after 20
// minutes of inactivity and reacts to a token clear from anywhere else in
// the app (e.g. a failed refresh in api-client), bouncing to /login instead
// of leaving the UI silently frozen (docs/decisions/log.md 2026-07-23 #9).
function AuthenticatedShell({ children }: { children: React.ReactNode }) {
  useIdleLogout()
  return <AuthGuard>{children}</AuthGuard>
}

export default function AppLayout() {
  const { Backdrop } = useDesign()
  const routerState = useRouterState()
  const path = routerState.location.pathname
  const isGuest = GUEST_PATHS.some((p) => path === p || path.startsWith(p))

  const content = <ApplicationShell isGuest={isGuest}><Outlet /></ApplicationShell>

  return (
    <>
      {!isGuest && <Backdrop />}

      <ToastProvider>
      <PeriodProvider>
        {isGuest ? content : <AuthenticatedShell>{content}</AuthenticatedShell>}
      </PeriodProvider>
      </ToastProvider>
    </>
  )
}
