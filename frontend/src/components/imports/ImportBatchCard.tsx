import type { ImportBatch, ImportBatchStatus } from '../../api/imports'
import { Link } from '@tanstack/react-router'
import { ProgressBar } from '../../ui/atoms/ProgressBar'
import { Card } from '../../ui/components/Card'

const STATUS_ICON: Record<ImportBatchStatus, string> = {
  pending:    '⏳',
  processing: '⚙',
  completed:  '✓',
  failed:     '✕',
}

export function ImportBatchCard({ batch }: { batch: ImportBatch }) {
  const imported = new Date(batch.imported_at).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  })
  const pct = batch.total_parsed > 0
    ? Math.round((batch.total_confirmed / batch.total_parsed) * 100)
    : 0

  return (
    <Card variant="interactive">
      <div className="batch-card-heading-row">
        <div className="row-content">
          <div className="batch-card-row">
            <p className="batch-card-text">{batch.filename}</p>
            <span className="batch-card-caption" data-status={batch.status}>
              {STATUS_ICON[batch.status]} {batch.status}
            </span>
            {batch.verification_status && (
              <span className="batch-card-panel">
                {batch.verification_status}
              </span>
            )}
          </div>
          <p className="faint-caption">{imported}</p>
        </div>
        <Link
          to="/imports/$batchId" params={{ batchId: batch.id }}
          className="secondary-action batch-card-review"
          onClick={e => e.stopPropagation()}
        >
          Review
        </Link>
      </div>

      {/* Progress bar */}
      {batch.total_parsed > 0 && (
        <div className="batch-card-content">
          <div className="batch-card-heading-row-muted">
            <span>{batch.total_confirmed} confirmed · {batch.total_rejected} rejected · {batch.total_parsed - batch.total_confirmed - batch.total_rejected} pending</span>
            <span className="numeric-text">{pct}%</span>
          </div>
          <ProgressBar percent={pct} label="Import progress" tone="positive" variant="compact" />
        </div>
      )}
    </Card>
  )
}
