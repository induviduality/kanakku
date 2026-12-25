import { SplitCard } from '../features/splits/SplitCard'
import { isUnsettled, isSplitInPeriod } from '../features/splits/splitDisplay'
import { CollectionPage } from '../ui/templates/CollectionPage'
import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useListSplits, useDeleteSplit, type Split } from '../api/splits'
import ConfirmDialog from '../components/ConfirmDialog'
import { usePeriod } from '../lib/period-context'
import { EmptyState } from '../components/EmptyState'
import { SplitDrawer } from '../components/drawers/SplitDrawer'
import { useToast } from '../lib/toast'

interface Props {
  mode: 'pending' | 'all'
}


export default function SplitsAll({ mode }: Props) {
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

  if (isLoading) {
    return (
      <div className="p-4 md:p-6 space-y-3 max-w-3xl mx-auto">
        {[0, 1, 2, 3, 4].map(i => (
          <div key={i} className="h-20 animate-pulse bg-surface-2 rounded-xl" />
        ))}
      </div>
    )
  }

  if (isError) {
    return <div className="p-6 text-center text-negative-dim">Failed to load splits.</div>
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

  return (
    <CollectionPage
      as="div"
      className="p-4 md:p-6 max-w-3xl mx-auto"
      header={
        <div className="flex items-center gap-3 mb-6">
          <Link to="/splits" className="text-xs text-fg-muted hover:text-fg">← Splits</Link>
          <h1 className="text-base font-semibold text-fg">{title}</h1>
          <span className="text-xs text-fg-faint">{mode === 'pending' ? 'All time' : shortLabel}</span>
        </div>
      }
    >

      {displayed.length === 0 ? (
        <EmptyState title={emptyTitle} description={emptyDesc} />
      ) : (
        <div className="space-y-3">
          {displayed.map(s => <SplitCard key={s.id} split={s} onSelect={setSelectedSplitId} onDelete={setDeleteTarget} />)}
        </div>
      )}

      {displayed.length > 0 && (
        <p className="mt-4 text-xs text-fg-faint text-center">
          {displayed.length} {displayed.length === 1 ? 'split' : 'splits'}
        </p>
      )}

      <SplitDrawer splitId={selectedSplitId} onClose={() => setSelectedSplitId(null)} />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete split"
        description="Remove this split? The linked transactions will not be deleted — only the split linkage is removed."
        confirmLabel="Delete"
        isDestructive
        onConfirm={() => {
          if (!deleteTarget) return
          deleteSplit.mutate(deleteTarget, {
            onSuccess: () => { setDeleteTarget(null); toast('Split deleted.') },
            onError: () => toast('Failed to delete split. Please try again.', 'error'),
          })
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </CollectionPage>
  )
}

export function SplitsPendingPage() {
  return <SplitsAll mode="pending" />
}

export function SplitsHistoryPage() {
  return <SplitsAll mode="all" />
}
