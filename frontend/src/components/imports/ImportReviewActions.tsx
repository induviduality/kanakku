import { Button } from '../../ui/atoms/Button'

export interface ImportReviewActionsProps {
  selectedCount: number
  recordCount: number
  hasDuplicates: boolean
  hasAccount: boolean
  confirming: boolean
  rejecting: boolean
  onConfirm: (force: boolean) => void
  onReject: () => void
}

export function ImportReviewActions({
  selectedCount, recordCount, hasDuplicates, hasAccount,
  confirming, rejecting, onConfirm, onReject,
}: ImportReviewActionsProps) {
  return (
    <div className="import-review-actions-row">
      <span className="faint-caption">
        {selectedCount > 0 ? `${selectedCount} selected` : `${recordCount} records`}
      </span>
      <Button
        onClick={() => onConfirm(false)}
        disabled={confirming || !hasAccount}
        title={!hasAccount ? 'Select an account first' : undefined}
        className="import-review-actions-confirm"
      >
        ✓ Confirm
      </Button>
      {hasDuplicates && (
        <Button variant="ghost"
          onClick={() => onConfirm(true)}
          disabled={confirming || !hasAccount}
          title={!hasAccount ? 'Select an account first' : undefined}
          className="import-review-actions-confirm"
        >
          Force confirm all
        </Button>
      )}
      <Button variant="destructive"
        onClick={onReject}
        disabled={rejecting}
        className="import-review-actions-reject"
      >
        ✕ Reject
      </Button>
    </div>
  )
}
