import { useState } from 'react'
import type { Split } from '../../api/splits'
import { useDeleteSplit,useListSplits } from '../../api/splits'
import { usePeriod } from '../../lib/period-context'
import { useToast } from '../../lib/toast'
import { isSplitInPeriod,isUnsettled } from './splitDisplay'

interface Props {
  mode: 'pending' | 'all'
}

export function useSplitsAllPageController({ mode }: Props) {
  const { data, isLoading, isError } = useListSplits()
  const { dashboardParams, shortLabel } = usePeriod()
  const [selectedSplitId, setSelectedSplitId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)
  const deleteSplit = useDeleteSplit()
  const { toast } = useToast()

  const title      = mode === 'pending' ? 'Unsettled Splits' : 'All Splits'
  const emptyTitle = mode === 'pending' ? 'No unsettled splits' : 'No splits in this period'
  const emptyDesc  = mode === 'pending'
    ? "You're all caught up — nothing owed or pending across any split."
    : 'Splits are created from the transaction detail page.'
  function confirmDelete() {
    if (!deleteTarget) return
    deleteSplit.mutate(deleteTarget, {
      onSuccess: () => { setDeleteTarget(null); toast('Split deleted.') },
      onError: () => toast('Failed to delete split. Please try again.', 'error'),
    })
  }

  const allSplits = data ?? []

  // Pending debt isn't period-scoped: a split stays visible on the pending
  // view from creation until it's settled, regardless of which period is
  // selected (docs/decisions/log.md 2026-07-23 #8). A settled/forgiven split
  // instead matches every period that any of its expense transactions falls
  // in — a multi-expense bundle split can span more than one month (#7/#8).
  const start = dashboardParams.start_date ?? ''
  const end   = dashboardParams.end_date ?? ''
  const inPeriod = (s: Split) => isSplitInPeriod(s, start, end)

  const displayed = mode === 'pending'
    ? allSplits.filter(isUnsettled)
    : allSplits.filter(inPeriod)

  return {
    displayed,
    confirmDelete,
    isLoading,
    isError,
    mode,
    title,
    shortLabel,
    emptyTitle,
    emptyDesc,
    setSelectedSplitId,
    setDeleteTarget,
    selectedSplitId,
    deleteTarget,
  }
}

export type SplitsAllPageModel = ReturnType<typeof useSplitsAllPageController>
