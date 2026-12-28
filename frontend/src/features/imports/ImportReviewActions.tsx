import { Button } from '../../ui/atoms/Button'

interface ImportReviewActionsProps {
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
    <div className="flex items-center gap-2 mb-4 flex-wrap">
      <span className="text-xs text-fg-faint">
        {selectedCount > 0 ? `${selectedCount} selected` : `${recordCount} records`}
      </span>
      <Button
        onClick={() => onConfirm(false)}
        disabled={confirming || !hasAccount}
        title={!hasAccount ? 'Select an account first' : undefined}
        className="disabled:opacity-50 disabled:cursor-not-allowed"
      >
        ✓ Confirm
      </Button>
      {hasDuplicates && (
        <Button variant="ghost"
          onClick={() => onConfirm(true)}
          disabled={confirming || !hasAccount}
          title={!hasAccount ? 'Select an account first' : undefined}
          className="disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Force confirm all
        </Button>
      )}
      <Button variant="destructive"
        onClick={onReject}
        disabled={rejecting}
        className="disabled:opacity-50"
      >
        ✕ Reject
      </Button>
    </div>
  )
}
