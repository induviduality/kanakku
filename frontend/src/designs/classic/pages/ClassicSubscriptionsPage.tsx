import { Link } from '@tanstack/react-router'
import { Pencil,Trash2 } from 'lucide-react'
import ConfirmDialog from '../../../components/ConfirmDialog'
import { EmptyState } from '../../../components/EmptyState'
import { SubscriptionForm } from '../../../features/subscriptions/SubscriptionForm'
import { SubscriptionStatusBadge } from '../../../features/subscriptions/SubscriptionStatusBadge'
import type { SubscriptionsPageModel } from '../../../features/subscriptions/useSubscriptionsPageController'
import { Button } from '../../../ui/atoms/Button'
import { CollectionHeader } from '../../../ui/templates/CollectionHeader'
import { CollectionPage } from '../../../ui/templates/CollectionPage'

export function ClassicSubscriptionsPage({
  confirmDelete,
  createSubscription,
  isLoading,
  setShowForm,
  showForm,
  createMutationPending,
  subscriptions,
  setDeleteTarget,
  deleteTarget,
}: SubscriptionsPageModel) {

  if (isLoading) return <p className="p-8 text-gray-500">Loading subscriptions…</p>

  return (
    <CollectionPage
      as="div"
      className="p-6 max-w-3xl mx-auto"
      header={
        <CollectionHeader
          title="Subscriptions"
          actions={
            <Button variant="unstyled"
              onClick={() => setShowForm(true)}
              className="rounded bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-700"
            >
              Add subscription
            </Button>
          }
        />
      }
    >

      {showForm && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4">New subscription</h2>
            <SubscriptionForm
              variant="inline"
              submitLabel="Add"
              onSubmit={createSubscription}
              cancel={<Button variant="unstyled" type="button" onClick={() => setShowForm(false)} className="rounded px-4 py-2 text-sm text-gray-600 hover:bg-gray-100">Cancel</Button>}
              isLoading={createMutationPending}
            />
          </div>
        </div>
      )}

      {(!subscriptions || subscriptions.length === 0) ? (
        <EmptyState title="No subscriptions yet" description="Add a subscription to track recurring payments." />
      ) : (
        <ul className="space-y-3">
          {subscriptions.map((sub) => (
            <li key={sub.id} className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    <Link to={`/subscriptions/${sub.id}` as any} className="font-medium text-indigo-700 hover:underline">
                      {sub.name}
                    </Link>
                    <SubscriptionStatusBadge status={sub.status} />
                  </div>
                  <p className="mt-1 text-sm text-gray-600">
                    {sub.currency} {sub.amount} · {sub.billing_cycle}
                    {sub.next_billing_date ? ` · next: ${sub.next_billing_date}` : ''}
                  </p>
                </div>
                <div className="flex gap-1 shrink-0">
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  <Link
                    to={`/subscriptions/${sub.id}/edit` as any}
                    className="p-1.5 rounded text-fg-muted hover:text-fg hover:bg-surface-2 transition-colors"
                    title="Edit"
                  >
                    <Pencil className="w-4 h-4" />
                  </Link>
                  <Button variant="unstyled"
                    onClick={() => setDeleteTarget(sub)}
                    className="p-1.5 rounded text-fg-muted hover:text-negative-dim hover:bg-negative/10 transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </li>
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
