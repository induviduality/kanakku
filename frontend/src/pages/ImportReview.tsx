import { Card } from '../ui/components/Card'
import { useImportReviewPageController } from '../features/imports/useImportReviewPageController'
import { Link } from '@tanstack/react-router'
import ConfirmDialog from '../ui/components/overlays/ConfirmDialog'
import { DuplicateResolveModal } from '../components/imports/DuplicateResolveModal'
import { ImportReviewActions } from '../components/imports/ImportReviewActions'
import { RecordRow } from '../components/imports/RecordRow'
import type { ImportReviewPageModel } from '../features/imports/useImportReviewPageController'
import { Input } from '../ui/atoms/Input'
import { Select } from '../ui/atoms/Select'
import { SegmentedControl } from '../ui/molecules/SegmentedControl'
import { ReviewPage } from '../ui/templates/ReviewPage'

export default function ImportReview() {
  const model = useImportReviewPageController()

  return <ImportReviewPageContent {...model} />
}

function ImportReviewPageContent({
  hasDuplicates,
  isFailedTab,
  isPendingTab,
  pendingRemaining,
  updateAccount,
  batchLoading,
  batch,
  activeTab,
  patchBatchMutationPending,
  accounts,
  TABS,
  setActiveTab,
  setSelectedIds,
  records,
  selectedIds,
  confirmMutationPending,
  rejectMutationPending,
  confirmSelected,
  setRejectConfirmOpen,
  recordsLoading,
  batchProcessing,
  toggleAll,
  batchId,
  suggestionByRecord,
  toggleSelect,
  setResolveRecord,
  resolveRecord,
  rejectConfirmOpen,
  rejectSelected,
}: ImportReviewPageModel) {

  if (batchLoading) {
    return (
      <div className="import-review-stack">
        {[0, 1, 2].map(i => <div key={i} className="import-review-loading" />)}
      </div>
    )
  }
  if (!batch) return <p className="import-review-text">Import batch not found.</p>

  return (
    <ReviewPage
      as="div"
      className="import-review-content"
      header={
        <div className="import-review-content-layout">
          <Link to="/imports" className="import-review-back-to-imports">
            ← Back to imports
          </Link>
          <div className="import-review-row">
            <h1 className="import-review-heading">{batch.filename}</h1>
            <span className={`import-review-caption ${batch.status === 'completed' ? "import-review-text-active" : batch.status === 'failed' ? "import-review-text-active-danger" : batch.status === 'processing' ? "import-review-text-active-accent" : "import-review-text-inactive"}`}>
              {batch.status}
            </span>
            {batch.verification_status && (
              <span className="import-review-panel">
                {batch.verification_status}
              </span>
            )}
          </div>
          <p className="faint-caption">
            <span className="numeric-text">{batch.total_parsed}</span> parsed &nbsp;·&nbsp;
            <span className="numeric-text positive-text">{batch.total_confirmed}</span> confirmed &nbsp;·&nbsp;
            <span className="numeric-text import-review-text-danger">{batch.total_rejected}</span> rejected &nbsp;·&nbsp;
            <span className="numeric-text warning-text">{pendingRemaining}</span> pending
          </p>

          {/* Account selector */}
          <div className="import-review-row-centered">
            <label className="import-review-account" htmlFor="batch-account">Account</label>
            <Select
              id="batch-account"
              value={batch.account_id ?? ''}
              onChange={e => updateAccount(e.target.value)}
              disabled={patchBatchMutationPending}
              className="import-review-batch-account"
            >
              <option value="">— select account —</option>
              {accounts.filter(a => !a.deleted_at).map(a => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </Select>
          </div>

          {!batch.account_id && (
            <p className="import-review-panel-bordered-small">
              Select an account above before confirming transactions.
            </p>
          )}
        </div>
      }
    >

      {/* Tabs */}
      <SegmentedControl variant="tabs" options={TABS.map(({ status, label }) => ({ value: status, label }))} value={activeTab} onChange={status => { setActiveTab(status); setSelectedIds(new Set()) }} />

      {/* Bulk actions */}
      {isPendingTab && records.length > 0 && (
        <ImportReviewActions
          selectedCount={selectedIds.size}
          recordCount={records.length}
          hasDuplicates={hasDuplicates}
          hasAccount={Boolean(batch.account_id)}
          confirming={confirmMutationPending}
          rejecting={rejectMutationPending}
          onConfirm={confirmSelected}
          onReject={() => setRejectConfirmOpen(true)}
        />
      )}

      {/* Duplicate info banner */}
      {hasDuplicates && records.length > 0 && (
        <div className="import-review-duplicate-notice">
          These transactions may already exist in your records. Use <strong>Resolve</strong> on each row
          to choose how to handle it, or use bulk actions above to force-confirm or reject all at once.
        </div>
      )}

      {/* Failed info banner */}
      {isFailedTab && records.length > 0 && (
        <div className="import-review-panel-danger-bordered-small">
          These records couldn't be turned into transactions when you last clicked Confirm — the reason
          is shown under each one. Double-click the name (or use <strong>Edit</strong>) to fix the values,
          save, then go to the <strong>Pending</strong> tab and Confirm again.
        </div>
      )}

      {/* Records table */}
      {recordsLoading || (batchProcessing && records.length === 0) ? (
        <div className="compact-stack">
          {[0, 1, 2, 3, 4].map(i => (
            <div key={i} className="import-review-loading-surface" />
          ))}
          {batchProcessing && (
            <p className="import-review-caption-muted-center-small">Parsing statement… this may take a moment.</p>
          )}
        </div>
      ) : records.length === 0 ? (
        <div className="import-review-text-muted-center">
          No {activeTab} records.
        </div>
      ) : (
        <Card className="import-review-scroll-area" variant="interactive">
          <table className="import-review-table">
            <thead className="import-review-table-header">
              <tr className="import-review-row-muted-strong">
                <th className="import-review-column-heading">
                  {isPendingTab && (
                    <Input variant="unstyled"
                      type="checkbox"
                      aria-label="select all"
                      checked={selectedIds.size === records.length && records.length > 0}
                      onChange={toggleAll}
                      className="import-review-select-all"
                    />
                  )}
                </th>
                <th className="import-review-column-heading-layout">Date</th>
                <th className="import-review-column-heading-layout">Description</th>
                <th className="import-review-column-heading-right">Amount</th>
                <th className="import-review-column-heading-layout">Type</th>
                <th className="import-review-column-heading-layout">Confidence</th>
                <th className="import-review-actions-heading"></th>
              </tr>
            </thead>
            <tbody>
              {records.map(record => (
                <RecordRow
                  key={record.id}
                  record={record}
                  batchId={batchId}
                  accounts={accounts}
                  sourceAccountId={batch?.account_id ?? null}
                  suggestion={suggestionByRecord.get(record.id)}
                  selected={selectedIds.has(record.id)}
                  onToggle={() => toggleSelect(record.id)}
                  onResolve={record.status === 'duplicate' ? () => setResolveRecord(record) : undefined}
                />
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {/* Duplicate resolution modal */}
      {resolveRecord && (
        <DuplicateResolveModal
          record={resolveRecord}
          batchId={batchId}
          accountId={batch.account_id}
          onClose={() => setResolveRecord(null)}
        />
      )}

      <ConfirmDialog
        open={rejectConfirmOpen}
        title="Reject records"
        description={`Reject ${selectedIds.size > 0 ? selectedIds.size : records.length} record${(selectedIds.size > 0 ? selectedIds.size : records.length) === 1 ? '' : 's'}? Rejected records will not be imported as transactions.`}
        confirmLabel="Reject"
        isDestructive
        onConfirm={rejectSelected}
        onCancel={() => setRejectConfirmOpen(false)}
      />
    </ReviewPage>
  )
}
