import { useRouterState } from '@tanstack/react-router'

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard' },
  { to: '/transactions', label: 'Transactions' },
  { to: '/accounts', label: 'Accounts' },
  { to: '/payees', label: 'Payees' },
  { to: '/categories', label: 'Categories' },
  { to: '/tags', label: 'Tags' },
  { to: '/budgets', label: 'Budgets' },
  { to: '/earmarks', label: 'Earmarks' },
  { to: '/piggy-banks', label: 'Savings Goals' },
  { to: '/splits', label: 'Splits' },
  { to: '/imports', label: 'Import' },
  { to: '/disputes', label: 'Disputes' },
  { to: '/subscriptions', label: 'Subscriptions' },
  { to: '/reports', label: 'Reports' },
  { to: '/recently-deleted', label: 'Bin' },
  { to: '/settings', label: 'Settings' },
]

export function useSideNavController() {
  const currentPath = useRouterState().location.pathname
  function isActive(to: string) {
    if (to === '/') return currentPath === '/'
    return currentPath === to || currentPath.startsWith(to + '/')
  }
  return { items: NAV_ITEMS, isActive }
}

export type SideNavModel = ReturnType<typeof useSideNavController>
