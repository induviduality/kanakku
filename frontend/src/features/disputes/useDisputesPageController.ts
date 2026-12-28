import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { usePotentialDuplicates,type PotentialDuplicateGroup } from '../../api/disputes'
import { usePeriod } from '../../lib/period-context'

export function useDisputesPageController() {
  const { dashboardParams, label, rangeStart, rangeEnd } = usePeriod()
  const from = dashboardParams.start_date ? rangeStart : undefined
  const to   = dashboardParams.end_date   ? rangeEnd   : undefined

  const { data, isLoading } = usePotentialDuplicates(from, to)
  const qc = useQueryClient()

  const [resolveGroup, setResolveGroup] = useState<PotentialDuplicateGroup | null>(null)
  const [dismissed, setDismissed] = useState<Set<string>>(new Set())

  function groupKey(g: PotentialDuplicateGroup) {
    return `${g.date}_${g.amount}`
  }

  function handleKeptOne() {
    if (resolveGroup) setDismissed((prev) => new Set([...prev, groupKey(resolveGroup)]))
    qc.invalidateQueries({ queryKey: ['potential-duplicates'] })
    setResolveGroup(null)
  }

  const visibleGroups = (data?.groups ?? []).filter((g) => !dismissed.has(groupKey(g)))
  return {
    label,
    isLoading,
    visibleGroups,
    groupKey,
    setResolveGroup,
    resolveGroup,
    handleKeptOne,
  }
}

export type DisputesPageModel = ReturnType<typeof useDisputesPageController>
