import { SplitDrawer } from '../components/drawers/SplitDrawer'
import { useSplitsAllPageController } from '../features/splits/useSplitsAllPageController'
import { Link } from '@tanstack/react-router'
import ConfirmDialog from '../ui/components/overlays/ConfirmDialog'
import { EmptyState } from '../ui/molecules/EmptyState'
import { SplitCard } from '../components/splits/SplitCard'
import type { SplitsAllPageModel } from '../features/splits/useSplitsAllPageController'
import { CollectionPage } from '../ui/templates/CollectionPage'

export default function SplitsAll(props: Parameters<typeof useSplitsAllPageController>[0]) {
  const model = useSplitsAllPageController(props)

  const { selectedSplitId, setSelectedSplitId } = model
  return (
    <>
      <SplitsAllPageContent {...model} />
      {!model.isLoading && !model.isError && (
        <SplitDrawer splitId={selectedSplitId} onClose={() => setSelectedSplitId(null)} />
      )}
    </>
  )
}

export function SplitsPendingPage() {
  return <SplitsAll mode="pending" />
}

export function SplitsHistoryPage() {
  return <SplitsAll mode="all" />
}

function SplitsAllPageContent({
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
  deleteTarget,
}: SplitsAllPageModel) {

  if (isLoading) {
    return (
      <div className="splits-all-stack">
        {[0, 1, 2, 3, 4].map(i => (
          <div key={i} className="splits-all-loading" />
        ))}
      </div>
    )
  }

  if (isError) {
    return <div className="splits-all-text">Failed to load splits.</div>
  }

  return (
    <CollectionPage
      as="div"
      className="collection-page-responsive"
      header={
        <div className="splits-all-row">
          <Link to="/splits" className="splits-all-splits">← Splits</Link>
          <h1 className="splits-all-heading">{title}</h1>
          <span className="faint-caption">{mode === 'pending' ? 'All time' : shortLabel}</span>
        </div>
      }
    >

      {displayed.length === 0 ? (
        <EmptyState title={emptyTitle} description={emptyDesc} />
      ) : (
        <div className="content-stack">
          {displayed.map(s => <SplitCard key={s.id} split={s} onSelect={setSelectedSplitId} onDelete={setDeleteTarget} />)}
        </div>
      )}

      {displayed.length > 0 && (
        <p className="splits-all-caption">
          {displayed.length} {displayed.length === 1 ? 'split' : 'splits'}
        </p>
      )}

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
