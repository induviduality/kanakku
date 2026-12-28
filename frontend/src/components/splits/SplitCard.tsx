import { Card } from '../../ui/components/Card'
import type { Split, SplitShareStatus } from '../../api/splits'
import { Trash2 } from 'lucide-react'
import { Button } from '../../ui/atoms/Button'

export type SplitCardProps = { split: Split; onSelect: (id: string) => void; onDelete: (id: string) => void }

function StatusBadge({ status }: { status: SplitShareStatus }) {
  const styles: Record<SplitShareStatus, string> = {
    pending:  'bg-warning/15 text-warning-dim',
    settled:  'bg-positive/10 text-positive-dim',
    forgiven: 'bg-surface-3 text-fg-muted',
  }
  return (
    <span className={`status-badge-caption ${styles[status]}`}>
      {status}
    </span>
  )
}

export function SplitCard({ split, onSelect, onDelete }: SplitCardProps) {
  // Own share (payee_id === null) is always considered fulfilled — exclude it from status
  const payeeShares = split.shares.filter(s => s.payee_id !== null)
  const pending  = payeeShares.filter(s => s.status === 'pending')
  const settled  = payeeShares.filter(s => s.status === 'settled')
  const forgiven = payeeShares.filter(s => s.status === 'forgiven')
  const total    = split.shares.reduce((sum, s) => sum + parseFloat(s.amount), 0)

  const overallStatus: SplitShareStatus =
    pending.length > 0 ? 'pending' : settled.length > 0 ? 'settled' : 'forgiven'

  return (
    <Card
      role="button"
      tabIndex={0}
      onClick={() => onSelect(split.id)}
      onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && onSelect(split.id)}
      className="split-card-content" variant="interactive"
    >
      <div className="split-card-heading-row">
        <div className="shrinkable-content">
          <p className="row-title">
            {split.notes ?? 'Split expense'}
          </p>
          <p className="faint-caption-spaced">
            {split.shares.length} {split.shares.length === 1 ? 'share' : 'shares'} &middot;{' '}
            {new Date(split.expense_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
          </p>
        </div>
        <div className="split-card-row">
          <span className="numeric-text small-heading">
            ₹{total.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </span>
          <StatusBadge status={overallStatus} />
          <Button variant="unstyled"
            onClick={e => { e.stopPropagation(); onDelete(split.id) }}
            className="split-card-delete-split"
            title="Delete split"
          >
            <Trash2 className="icon-small" />
          </Button>
        </div>
      </div>

      {split.shares.length > 0 && (
        <div className="split-card-row-layout">
          {pending.length  > 0 && <span className="faint-caption">{pending.length} pending</span>}
          {settled.length  > 0 && <span className="faint-caption">{settled.length > 0 && pending.length > 0 ? '· ' : ''}{settled.length} settled</span>}
          {forgiven.length > 0 && <span className="faint-caption">· {forgiven.length} forgiven</span>}
        </div>
      )}
    </Card>
  )
}
