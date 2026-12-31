import { PiggyBankCard } from '../components/piggy-banks/PiggyBankCard'
import { PiggyBankDrawer } from '../components/drawers/PiggyBankDrawer'
import { usePiggyBanksPageController } from '../features/piggy-banks/usePiggyBanksPageController'
import ConfirmDialog from '../ui/components/overlays/ConfirmDialog'
import { EmptyState } from '../ui/molecules/EmptyState'
import { PiggyBankFormView } from '../components/forms/PiggyBankForm'
import type { PiggyBanksPageModel } from '../features/piggy-banks/usePiggyBanksPageController'
import { Button } from '../ui/atoms/Button'
import { CollectionHeader } from '../ui/templates/CollectionHeader'
import { CollectionPage } from '../ui/templates/CollectionPage'

export default function PiggyBanks() {
  const model = usePiggyBanksPageController()

  const { drawerPiggyId, setDrawerPiggyId } = model
  return (
    <>
      <PiggyBanksPageContent {...model} />
      {!model.isLoading && (
        <PiggyBankDrawer piggyId={drawerPiggyId} onClose={() => setDrawerPiggyId(null)} />
      )}
    </>
  )
}

function PiggyBanksPageContent({
  confirmDelete,
  form,
  openForm,
  isLoading,
  setShowForm,
  showForm,
  piggyBanks,
  setDrawerPiggyId,
  setDeleteTarget,
  deleteTarget,
}: PiggyBanksPageModel) {

  if (isLoading) return <p className="page-loading">Loading piggy banks…</p>

  return (
    <CollectionPage
      as="div"
      className="collection-page-standard"
      header={
        <CollectionHeader
          title="Piggy Banks"
          actions={
            <Button variant="unstyled"
              onClick={openForm}
              className="piggy-banks-add-piggy-bank"
            >
              Add piggy bank
            </Button>
          }
        />
      }
    >

      {showForm && (
        <div role="dialog" aria-modal="true" className="piggy-banks-overlay">
          <div className="piggy-banks-content">
            <h2 className="piggy-banks-new-piggy-bank">New piggy bank</h2>
            <PiggyBankFormView
              model={form}
              cancel={<Button variant="unstyled" type="button" onClick={() => setShowForm(false)} className="piggy-banks-cancel">Cancel</Button>}
            />
          </div>
        </div>
      )}

      {(!piggyBanks || piggyBanks.length === 0) ? (
        <EmptyState title="No savings goals yet" description="Create a piggy bank to start saving towards a goal." />
      ) : (
        <ul className="piggy-banks-list">
          {piggyBanks.map(pig => (
            <PiggyBankCard key={pig.id} pig={pig} onOpen={() => setDrawerPiggyId(pig.id)} onDelete={() => setDeleteTarget(pig)} />
          ))}
        </ul>
      )}

      {deleteTarget && (
        <ConfirmDialog
          open
          title="Delete piggy bank"
          description={`Delete "${deleteTarget.name}"? This can be undone within 30 days.`}
          confirmLabel="Delete"
          isDestructive
          onConfirm={confirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

    </CollectionPage>
  )
}
