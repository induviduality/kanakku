import type { Subscription } from '../../api/subscriptions'
import { Link } from '@tanstack/react-router'
import { Pencil, Trash2 } from 'lucide-react'
import { Button } from '../../ui/atoms/Button'
import { SubscriptionStatusBadge } from './SubscriptionStatusBadge'


export function SubscriptionRow({ sub, onDelete }: { sub: Subscription; onDelete: () => void }) {
  return (
    <li className="subscriptions-item">
      <div className="subscriptions-heading-row">
        <div className="row-content">
          <div className="subscriptions-row">
            <Link to="/subscriptions/$subId" params={{ subId: sub.id }} className="subscriptions-action">
              {sub.name}
            </Link>
            <SubscriptionStatusBadge status={sub.status} />
          </div>
          <p className="subscriptions-text">
            {sub.currency} {sub.amount} · {sub.billing_cycle}
            {sub.next_billing_date ? ` · next: ${sub.next_billing_date}` : ''}
          </p>
        </div>
        <div className="subscriptions-row-fixed-compact">
          <Link
            to="/subscriptions/$subId/edit" params={{ subId: sub.id }}
            className="action-icon-edit"
            title="Edit"
          >
            <Pencil className="icon-standard" />
          </Link>
          <Button variant="unstyled"
            onClick={onDelete}
            className="action-icon-delete"
            title="Delete"
          >
            <Trash2 className="icon-standard" />
          </Button>
        </div>
      </div>
    </li>
  )
}
