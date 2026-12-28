import { useRouterState } from '@tanstack/react-router'
import { buildBreadcrumbs } from '../../lib/breadcrumbs'
import { usePeriod } from '../../lib/period-context'

export function useTopNavController() {
  const routerState = useRouterState()
  const path = routerState.location.pathname
  const crumbs = buildBreadcrumbs(path)
  const { selection, setSelection, shortLabel } = usePeriod()
  return {
    crumbs,
    selection,
    shortLabel,
    setSelection,
  }
}

export type TopNavModel = ReturnType<typeof useTopNavController>
