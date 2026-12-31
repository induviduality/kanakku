import { SplitDrawer } from '../components/drawers/SplitDrawer'
import { CreateSplitDrawer } from '../components/drawers/CreateSplitDrawer'
import { useSplitsPageController } from '../features/splits/useSplitsPageController'
import { Link } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import ConfirmDialog from '../ui/components/overlays/ConfirmDialog'
import { EmptyState } from '../ui/molecules/EmptyState'
import { SplitCard } from '../components/splits/SplitCard'
import type { SplitsPageModel } from '../features/splits/useSplitsPageController'
import { Button } from '../ui/atoms/Button'
import { CollectionPage } from '../ui/templates/CollectionPage'

export default function Splits() {
  const model = useSplitsPageController()

  const { selectedSplitId, setSelectedSplitId, createOpen, setCreateOpen } = model
  return (
    <>
      <SplitsPageContent {...model} />
      {!model.isLoading && !model.isError && (
        <>
          <SplitDrawer splitId={selectedSplitId} onClose={() => setSelectedSplitId(null)} />
          <CreateSplitDrawer
            open={createOpen}
            onClose={() => setCreateOpen(false)}
            onCreated={id => setSelectedSplitId(id)}
          />
        </>
      )}
    </>
  )
}

function SectionHeader({ title, viewAllTo, hasItems }: { title: string; viewAllTo: '/splits/pending' | '/splits/history'; hasItems: boolean }) {
  return (
    <div className="spaced-heading-row">
      <h2 className="section-header-heading">{title}</h2>
      {hasItems && (
        <Link to={viewAllTo} className="accent-caption-link">
          View all →
        </Link>
      )}
    </div>
  )
}

function SplitsPageContent({
  periodSplits,
  unsettled,
  confirmDelete,
  isLoading,
  isError,
  setCreateOpen,
  setSelectedSplitId,
  setDeleteTarget,
  shortLabel,
  deleteTarget,
}: SplitsPageModel) {

  if (isLoading) {
    return (
      <div className="splits-stack">
        {[0, 1, 2].map(i => (
          <div key={i} className="splits-loading" />
        ))}
      </div>
    )
  }

  if (isError) {
    return <div className="splits-text">Failed to load splits.</div>
  }

  return (
    <>
    <CollectionPage
      as="div"
      className="splits-stack-spaced"
      header={
        <div className="content-heading-row">
          <h1 className="splits-splits">Splits</h1>
          <Button variant="unstyled"
            type="button"
            onClick={() => setCreateOpen(true)}
            className="splits-create-split"
          >
            <Plus className="icon-standard-alt" /> Create Split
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
            <div className="content-stack">
              {unsettled.slice(0, 5).map(s => <SplitCard key={s.id} split={s} onSelect={setSelectedSplitId} onDelete={setDeleteTarget} />)}
            </div>
            {unsettled.length > 5 && (
              <p className="splits-caption">
                +{unsettled.length - 5} more &mdash;{' '}
                <Link to="/splits/pending" className="splits-view-all">view all</Link>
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
            <div className="content-stack">
              {periodSplits.slice(0, 5).map(s => <SplitCard key={s.id} split={s} onSelect={setSelectedSplitId} onDelete={setDeleteTarget} />)}
            </div>
            {periodSplits.length > 5 && (
              <p className="splits-caption">
                +{periodSplits.length - 5} more &mdash;{' '}
                <Link to="/splits/history" className="splits-view-all">view all</Link>
              </p>
            )}
          </>
        )}
      </section>
    </CollectionPage>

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
