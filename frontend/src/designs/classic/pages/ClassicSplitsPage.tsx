import { Link } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import ConfirmDialog from '../../../components/ConfirmDialog'
import { EmptyState } from '../../../components/EmptyState'
import { CreateSplitDrawer } from '../../../components/drawers/CreateSplitDrawer'
import { SplitDrawer } from '../../../components/drawers/SplitDrawer'
import { SplitCard } from '../../../features/splits/SplitCard'
import type { SplitsPageModel } from '../../../features/splits/useSplitsPageController'
import { Button } from '../../../ui/atoms/Button'
import { CollectionPage } from '../../../ui/templates/CollectionPage'

function SectionHeader({ title, viewAllTo, hasItems }: { title: string; viewAllTo: '/splits/pending' | '/splits/history'; hasItems: boolean }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <h2 className="text-sm font-semibold text-fg-muted uppercase tracking-wide">{title}</h2>
      {hasItems && (
        <Link to={viewAllTo} className="text-xs text-accent hover:underline">
          View all →
        </Link>
      )}
    </div>
  )
}

export function ClassicSplitsPage({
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
}: SplitsPageModel) {

  if (isLoading) {
    return (
      <div className="p-4 md:p-6 space-y-3 max-w-3xl mx-auto">
        {[0, 1, 2].map(i => (
          <div key={i} className="h-20 animate-pulse bg-surface-2 rounded-xl" />
        ))}
      </div>
    )
  }

  if (isError) {
    return <div className="p-6 text-center text-negative-dim">Failed to load splits.</div>
  }

  return (
    <>
    <CollectionPage
      as="div"
      className="p-4 md:p-6 max-w-3xl mx-auto space-y-8"
      header={
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold text-fg">Splits</h1>
          <Button variant="unstyled"
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-white hover:bg-accent/90"
          >
            <Plus className="h-4 w-4" /> Create Split
          </Button>
        </div>
      }
    >

      {/* Unsettled section */}
      <section>
        <SectionHeader title="Unsettled" viewAllTo="/splits/pending" hasItems={unsettled.length > 0} />
        {unsettled.length === 0 ? (
          <EmptyState
            title="No unsettled splits"
            description="You're all caught up — nothing owed or pending across any split."
          />
        ) : (
          <>
            <div className="space-y-3">
              {unsettled.slice(0, 5).map(s => <SplitCard key={s.id} split={s} onSelect={setSelectedSplitId} onDelete={setDeleteTarget} />)}
            </div>
            {unsettled.length > 5 && (
              <p className="mt-3 text-xs text-fg-faint text-center">
                +{unsettled.length - 5} more &mdash;{' '}
                <Link to="/splits/pending" className="text-accent hover:underline">view all</Link>
              </p>
            )}
          </>
        )}
      </section>

      {/* All splits section */}
      <section>
        <SectionHeader title={`All Splits — ${shortLabel}`} viewAllTo="/splits/history" hasItems={periodSplits.length > 0} />
        {periodSplits.length === 0 ? (
          <EmptyState
            title="No splits in this period"
            description="Splits are created from the transaction detail page."
          />
        ) : (
          <>
            <div className="space-y-3">
              {periodSplits.slice(0, 5).map(s => <SplitCard key={s.id} split={s} onSelect={setSelectedSplitId} onDelete={setDeleteTarget} />)}
            </div>
            {periodSplits.length > 5 && (
              <p className="mt-3 text-xs text-fg-faint text-center">
                +{periodSplits.length - 5} more &mdash;{' '}
                <Link to="/splits/history" className="text-accent hover:underline">view all</Link>
              </p>
            )}
          </>
        )}
      </section>
    </CollectionPage>

    <SplitDrawer splitId={selectedSplitId} onClose={() => setSelectedSplitId(null)} />
    <CreateSplitDrawer
      open={createOpen}
      onClose={() => setCreateOpen(false)}
      onCreated={id => setSelectedSplitId(id)}
    />

    <ConfirmDialog
      open={!!deleteTarget}
      title="Delete split"
      description="Remove this split? The linked transactions will not be deleted — only the split linkage is removed."
      confirmLabel="Delete"
      isDestructive
      onConfirm={confirmDelete}
      onCancel={() => setDeleteTarget(null)}
    />
    </>
  )
}
