import { useSubscriptionDetailPageController } from '../features/subscriptions/useSubscriptionDetailPageController'
import { Link } from '@tanstack/react-router'
import { Pencil } from 'lucide-react'
import { SubscriptionStatusBadge } from '../components/subscriptions/SubscriptionStatusBadge'
import type { SubscriptionDetailPageModel } from '../features/subscriptions/useSubscriptionDetailPageController'
import { DetailPage } from '../ui/templates/DetailPage'

export default function SubscriptionDetail() {
  const model = useSubscriptionDetailPageController()

  return <SubscriptionDetailPageContent {...model} />
}

function SubscriptionDetailPageContent({
  subLoading,
  sub,
  histLoading,
  history,
}: SubscriptionDetailPageModel) {

  if (subLoading) return <p className="page-loading">Loading subscription…</p>
  if (!sub) return <p className="subscription-detail-text">Subscription not found.</p>

  return (
    <DetailPage
      as="div"
      className="collection-page-standard"
      back={
        <div className="section-spacing">
          <Link to="/subscriptions" className="action-link">
            ← Back to subscriptions
          </Link>
        </div>
      }
      heading={
        <div className="subscription-detail-panel">
          <div className="subscription-detail-heading-row">
            <div>
              <h1 className="section-heading">{sub.name}</h1>
              <p className="subscription-detail-text-layout">
                {sub.currency} {sub.amount} · {sub.billing_cycle} (day {sub.billing_day})
              </p>
              {sub.next_billing_date && (
                <p className="subscription-detail-text-muted">Next billing: {sub.next_billing_date}</p>
              )}
            </div>
            <SubscriptionStatusBadge status={sub.status} variant="detail" />
          </div>
          {sub.url && (
            <a
              href={sub.url}
              target="_blank"
              rel="noopener noreferrer"
              className="subscription-detail-action"
            >
              {sub.url}
            </a>
          )}
          {sub.notes && <p className="subscription-detail-notes">{sub.notes}</p>}

          <div className="subscription-detail-row">
            <Link
              to="/subscriptions/$subId/edit" params={{ subId: sub.id }}
              className="action-icon-edit"
              title="Edit"
            >
              <Pencil className="icon-standard" />
            </Link>
          </div>
        </div>
      }
    >

      <h2 className="subscription-detail-transaction-history">Transaction history</h2>
      {histLoading ? (
        <p className="muted-text">Loading history…</p>
      ) : history.length === 0 ? (
        <p className="subscription-detail-text-muted-center">No transactions linked to this subscription.</p>
      ) : (
        <ul className="compact-stack">
          {(history as Array<Record<string, unknown>>).map((txn) => (
            <li key={String(txn.id)} className="subscription-detail-item">
              <div className="content-heading-row">
                <span className="subscription-transaction-description">{String(txn.description ?? '—')}</span>
                <span className="emphasis-text">
                  {String(txn.currency)} {String(txn.amount)}
                </span>
              </div>
              <p className="subscription-detail-caption">
                {new Date(String(txn.transacted_at)).toLocaleDateString()}
              </p>
            </li>
          ))}
        </ul>
      )}
    </DetailPage>
  )
}
