import { SubscriptionRow } from '../components/subscriptions/SubscriptionRow'
import { useSubscriptionsPageController } from '../features/subscriptions/useSubscriptionsPageController'
import ConfirmDialog from '../ui/components/overlays/ConfirmDialog'
import { EmptyState } from '../ui/molecules/EmptyState'
import { SubscriptionFormView } from '../components/forms/SubscriptionForm'
import type { SubscriptionsPageModel } from '../features/subscriptions/useSubscriptionsPageController'
import { Button } from '../ui/atoms/Button'
import { CollectionHeader } from '../ui/templates/CollectionHeader'
import { CollectionPage } from '../ui/templates/CollectionPage'

export default function Subscriptions() {
  const model = useSubscriptionsPageController()

  return <SubscriptionsPageContent {...model} />
}

function SubscriptionsPageContent({
  confirmDelete,
  form,
  openForm,
  isLoading,
  setShowForm,
  showForm,
  subscriptions,
  setDeleteTarget,
  deleteTarget,
}: SubscriptionsPageModel) {

  if (isLoading) return <p className="page-loading">Loading subscriptions…</p>

  return (
    <CollectionPage
      as="div"
      className="collection-page-standard"
      header={
        <CollectionHeader
          title="Subscriptions"
          actions={
            <Button variant="unstyled"
              onClick={openForm}
              className="subscriptions-add-subscription"
            >
              Add subscription
            </Button>
          }
        />
      }
    >

      {showForm && (
        <div role="dialog" aria-modal="true" className="subscriptions-overlay">
          <div className="subscriptions-content">
            <h2 className="subscriptions-new-subscription">New subscription</h2>
            <SubscriptionFormView
              model={form}
              cancel={<Button variant="unstyled" type="button" onClick={() => setShowForm(false)} className="subscriptions-cancel">Cancel</Button>}
            />
          </div>
        </div>
      )}

      {(!subscriptions || subscriptions.length === 0) ? (
        <EmptyState title="No subscriptions yet" description="Add a subscription to track recurring payments." />
      ) : (
        <ul className="content-stack">
          {subscriptions.map(sub => (
            <SubscriptionRow key={sub.id} sub={sub} onDelete={() => setDeleteTarget(sub)} />
          ))}
        </ul>
      )}

      {deleteTarget && (
        <ConfirmDialog
          open
          title="Delete subscription"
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
