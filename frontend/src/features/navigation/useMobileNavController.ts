import { useRouterState } from '@tanstack/react-router'
import { useState } from 'react'
import { useLogout } from '../../api/auth'

const MORE_LINKS = [
  { to: '/accounts', label: 'Accounts' },
  { to: '/payees', label: 'Payees' },
  { to: '/categories', label: 'Categories' },
  { to: '/tags', label: 'Tags' },
  { to: '/subscriptions', label: 'Subscriptions' },
  { to: '/earmarks', label: 'Earmarks' },
  { to: '/piggy-banks', label: 'Piggy Banks' },
  { to: '/splits', label: 'Splits' },
  { to: '/disputes', label: 'Disputes' },
  { to: '/imports', label: 'Imports' },
  { to: '/reports', label: 'Reports' },
  { to: '/recently-deleted', label: 'Bin' },
  { to: '/settings', label: 'Settings' },
]

export function useMobileNavController() {
  const [moreOpen, setMoreOpen] = useState(false)
  const routerState = useRouterState()
  const currentPath = routerState.location.pathname
  const logout = useLogout()

  function isActive(to: string) {
    if (to === '/') return currentPath === '/'
    return currentPath.startsWith(to)
  }
  function handleLogout() {
    setMoreOpen(false); logout.mutate()
  }

  return {
    handleLogout,
    isActive,
    setMoreOpen,
    moreOpen,
    MORE_LINKS,
    logoutPending: logout.isPending,
  }
}

export type MobileNavModel = ReturnType<typeof useMobileNavController>
