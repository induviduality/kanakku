import { useState } from 'react'
import type { Split } from '../../api/splits'
import { useDeleteSplit,useListSplits } from '../../api/splits'
import { usePeriod } from '../../lib/period-context'
import { useToast } from '../../lib/toast'
import { isSplitInPeriod,isUnsettled } from './splitDisplay'

export function useSplitsPageController() {
  const { data, isLoading, isError } = useListSplits()
  const { dashboardParams, shortLabel } = usePeriod()
  const [selectedSplitId, setSelectedSplitId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const deleteSplit = useDeleteSplit()
  const { toast } = useToast()
  function confirmDelete() {
    if (!deleteTarget) return
    deleteSplit.mutate(deleteTarget, {
      onSuccess: () => { setDeleteTarget(null); toast('Split deleted.') },
      onError: () => toast('Failed to delete split. Please try again.', 'error'),
    })
  }

  const allSplits = data ?? []

  const start = dashboardParams.start_date ?? ''
  const end   = dashboardParams.end_date ?? ''

  // Debt tracking is the wrong thing to period-scope: a pending split from
  // three months ago is still owed today, so it must keep showing up in
  // every period's view until it's settled — not just the period the
  // original expense happened in (docs/decisions/log.md 2026-07-23 #8).
  // Once fully settled/forgiven, a split "moves" into the period(s) of its
  // underlying expense transaction(s) — for a multi-expense bundle split
  // that can be more than one month, so match against every expense date,
  // not just the earliest (#7/#8).
  const inPeriod = (s: Split) => isSplitInPeriod(s, start, end)

  const periodSplits  = allSplits.filter(inPeriod)
  const unsettled = allSplits.filter(isUnsettled)

  return {
    periodSplits,
    unsettled,
    confirmDelete,
    isLoading,
    isError,
    setCreateOpen,
    setSelectedSplitId,
    setDeleteTarget,
    shortLabel,
    selectedSplitId,
    createOpen,
    deleteTarget,
  }
}

export type SplitsPageModel = ReturnType<typeof useSplitsPageController>
