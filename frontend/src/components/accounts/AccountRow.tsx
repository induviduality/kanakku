import type { Account } from '../../api/accounts'
import { ChevronDown, ChevronRight, Pencil, Trash2 } from 'lucide-react'
import { Button } from '../../ui/atoms/Button'
import { PaymentMethodsPanel } from './PaymentMethodsPanel'
import { formatAccountBalance } from '../../lib/balance'

export function AccountRow({ acc, expanded, onOpen, onEdit, onDelete, onTogglePaymentMethods }: {
  acc: Account
  expanded: boolean
  onOpen: () => void
  onEdit: () => void
  onDelete: () => void
  onTogglePaymentMethods: () => void
}) {
  const disp = formatAccountBalance(parseFloat(acc.current_balance), acc.type)
  return (
    <div className="accounts-panel">
      <div className="accounts-heading-row">
        <div
          className="accounts-row"
          onClick={() => onOpen()}
        >
          <p className="accounts-text">{acc.name}</p>
          <p className="secondary-text">
            {acc.type.replace('_', ' ')} · {acc.currency}{' '}
            <span className="balance-value" data-tone={disp.tone}>{disp.label}</span>
          </p>
        </div>
        <div className="inline-content">
          {acc.type !== 'credit_card' && (
            <Button variant="unstyled"
              onClick={() =>
                onTogglePaymentMethods()
              }
              className="action-icon-edit"
              aria-expanded={expanded}
              aria-label={`${expanded ? 'Hide' : 'Show'} payment methods for ${acc.name}`}
              title="Payment methods"
            >
              {expanded ? <ChevronDown className="icon-standard" /> : <ChevronRight className="icon-standard" />}
            </Button>
          )}
          <Button variant="unstyled"
            onClick={() => onEdit()}
            className="action-icon-edit"
            title="Edit"
          >
            <Pencil className="icon-standard" />
          </Button>
          <Button variant="unstyled"
            onClick={() => onDelete()}
            className="action-icon-delete"
            title="Delete"
          >
            <Trash2 className="icon-standard" />
          </Button>
        </div>
      </div>

      {expanded && (
        <div className="accounts-content-layout">
          <PaymentMethodsPanel account={acc} />
        </div>
      )}
    </div>

  )
}
