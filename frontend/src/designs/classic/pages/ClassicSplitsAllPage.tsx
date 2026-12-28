import { Link } from '@tanstack/react-router'
import ConfirmDialog from '../../../components/ConfirmDialog'
import { EmptyState } from '../../../components/EmptyState'
import { SplitDrawer } from '../../../components/drawers/SplitDrawer'
import { SplitCard } from '../../../features/splits/SplitCard'
import type { SplitsAllPageModel } from '../../../features/splits/useSplitsAllPageController'
import { CollectionPage } from '../../../ui/templates/CollectionPage'

export function ClassicSplitsAllPage({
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
}: SplitsAllPageModel) {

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
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </CollectionPage>
  )
}
