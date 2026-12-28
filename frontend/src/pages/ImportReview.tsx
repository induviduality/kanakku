import { RecordRow } from '../features/imports/RecordRow'
import { DuplicateResolveModal } from '../features/imports/DuplicateResolveModal'
import { ReviewPage } from '../ui/templates/ReviewPage'
import { ImportReviewActions } from '../features/imports/ImportReviewActions'
import { Input } from '../ui/atoms/Input'
import { Select } from '../ui/atoms/Select'
import { useState } from 'react'
import { Link, useParams } from '@tanstack/react-router'
import {
  useGetImportBatch,
  useGetImportRecords,
  usePatchBatch,
  useConfirmRecords,
  useRejectRecords,
  useTransferSuggestions,
  type RawImportRecord,
  type RecordStatus,
} from '../api/imports'
import { useAccounts } from '../api/accounts'
import { useToast } from '../lib/toast'
import ConfirmDialog from '../components/ConfirmDialog'
import { SegmentedControl } from '../ui/molecules/SegmentedControl'

const TABS: { status: RecordStatus; label: string }[] = [
  { status: 'pending',   label: 'Pending' },
  { status: 'confirmed', label: 'Confirmed' },
  { status: 'rejected',  label: 'Rejected' },
  { status: 'duplicate', label: 'Duplicate' },
  { status: 'failed',    label: 'Failed' },
]

// ── Page ──────────────────────────────────────────────────────────────────────

export default function ImportReview() {
  const { batchId } = useParams({ strict: false }) as { batchId: string }
  const [activeTab, setActiveTab] = useState<RecordStatus>('pending')
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [resolveRecord, setResolveRecord] = useState<RawImportRecord | null>(null)
  const [rejectConfirmOpen, setRejectConfirmOpen] = useState(false)
  const { toast } = useToast()

  const { data: batch, isLoading: batchLoading } = useGetImportBatch(batchId)
  const batchProcessing = batch?.status === 'pending' || batch?.status === 'processing'
  const { data: records = [], isLoading: recordsLoading } = useGetImportRecords(batchId, activeTab, batchProcessing)
  const { data: accounts = [] } = useAccounts()
  // Bill-payment hints only make sense on the pending tab and once parsing is done.
  const { data: suggestions = [] } = useTransferSuggestions(
    batchId,
    activeTab === 'pending' && !batchProcessing,
  )
  const suggestionByRecord = new Map(suggestions.map(s => [s.record_id, s]))
  const confirmMutation = useConfirmRecords(batchId)
  const rejectMutation = useRejectRecords(batchId)
  const patchBatchMutation = usePatchBatch(batchId)

  function toggleSelect(id: string) {
    setSelectedIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) { next.delete(id) } else { next.add(id) }
      return next
    })
  }

  function toggleAll() {
    setSelectedIds(selectedIds.size === records.length ? new Set() : new Set(records.map(r => r.id)))
  }

  function confirmSelected(force = false) {
    const ids = selectedIds.size > 0 ? Array.from(selectedIds) : undefined
    confirmMutation.mutate(
      { record_ids: ids, force },
      {
        onSuccess: () => { setSelectedIds(new Set()); toast('Transactions confirmed.') },
        onError: () => toast('Failed to confirm transactions. Please try again.', 'error'),
      },
    )
  }

  function rejectSelected() {
    const ids = selectedIds.size > 0 ? Array.from(selectedIds) : undefined
    rejectMutation.mutate(
      { record_ids: ids },
      {
        onSuccess: () => { setRejectConfirmOpen(false); setSelectedIds(new Set()); toast('Records rejected.') },
        onError: () => toast('Failed to reject transactions. Please try again.', 'error'),
      },
    )
  }

  if (batchLoading) {
    return (
      <div className="p-4 md:p-6 max-w-5xl mx-auto space-y-3">
        {[0, 1, 2].map(i => <div key={i} className="h-14 animate-pulse bg-surface-2 rounded-xl" />)}
      </div>
    )
  }
  if (!batch) return <p className="p-8 text-negative-dim text-center">Import batch not found.</p>

  const hasDuplicates = activeTab === 'duplicate'
  const isFailedTab = activeTab === 'failed'
  const isPendingTab = activeTab === 'pending' || hasDuplicates
  const pendingRemaining = batch.total_parsed - batch.total_confirmed - batch.total_rejected

  return (
    <ReviewPage
      as="div"
      className="p-4 md:p-6 max-w-5xl mx-auto"
      header={
        <div className="mb-5">
          <Link to="/imports" className="text-xs text-fg-faint hover:text-accent transition-colors">
            ← Back to imports
          </Link>
          <div className="flex items-center gap-2 flex-wrap mt-2 mb-1">
            <h1 className="text-xl font-bold text-fg">{batch.filename}</h1>
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
              batch.status === 'completed' ? 'bg-positive/10 text-positive-dim' :
              batch.status === 'failed'    ? 'bg-negative/10 text-negative-dim' :
              batch.status === 'processing'? 'bg-accent/15 text-accent' :
                                             'bg-warning/15 text-warning-dim'
            }`}>
              {batch.status}
            </span>
            {batch.verification_status && (
              <span className="text-[10px] text-fg-faint border border-border/50 px-1.5 py-0.5 rounded-full">
                {batch.verification_status}
              </span>
            )}
          </div>
          <p className="text-xs text-fg-faint">
            <span className="kk-mono">{batch.total_parsed}</span> parsed &nbsp;·&nbsp;
            <span className="kk-mono text-positive-dim">{batch.total_confirmed}</span> confirmed &nbsp;·&nbsp;
            <span className="kk-mono text-negative-dim">{batch.total_rejected}</span> rejected &nbsp;·&nbsp;
            <span className="kk-mono text-warning-dim">{pendingRemaining}</span> pending
          </p>

          {/* Account selector */}
          <div className="mt-3 flex items-center gap-2">
            <label className="text-xs text-fg-faint shrink-0" htmlFor="batch-account">Account</label>
            <Select
              id="batch-account"
              value={batch.account_id ?? ''}
              onChange={e => patchBatchMutation.mutate(
                { account_id: e.target.value || null },
                {
                  onSuccess: () => toast('Account updated.'),
                  onError: () => toast('Failed to update account. Please try again.', 'error'),
                },
              )}
              disabled={patchBatchMutation.isPending}
              className="h-7 text-xs max-w-xs"
            >
              <option value="">— select account —</option>
              {accounts.filter(a => !a.deleted_at).map(a => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </Select>
          </div>

          {!batch.account_id && (
            <p className="mt-2 text-xs text-warning-dim bg-warning/5 border border-warning/20 rounded-lg px-3 py-2">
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
          confirming={confirmMutation.isPending}
          rejecting={rejectMutation.isPending}
          onConfirm={confirmSelected}
          onReject={() => setRejectConfirmOpen(true)}
        />
      )}

      {/* Duplicate info banner */}
      {hasDuplicates && records.length > 0 && (
        <div className="mb-4 rounded-lg border border-warning/30 bg-warning/5 px-4 py-3 text-xs text-warning-dim">
          These transactions may already exist in your records. Use <strong>Resolve</strong> on each row
          to choose how to handle it, or use bulk actions above to force-confirm or reject all at once.
        </div>
      )}

      {/* Failed info banner */}
      {isFailedTab && records.length > 0 && (
        <div className="mb-4 rounded-lg border border-negative/30 bg-negative/5 px-4 py-3 text-xs text-negative-dim">
          These records couldn't be turned into transactions when you last clicked Confirm — the reason
          is shown under each one. Double-click the name (or use <strong>Edit</strong>) to fix the values,
          save, then go to the <strong>Pending</strong> tab and Confirm again.
        </div>
      )}

      {/* Records table */}
      {recordsLoading || (batchProcessing && records.length === 0) ? (
        <div className="space-y-2">
          {[0, 1, 2, 3, 4].map(i => (
            <div key={i} className="h-10 animate-pulse bg-surface-2 rounded-lg" />
          ))}
          {batchProcessing && (
            <p className="text-center text-xs text-fg-faint pt-2">Parsing statement… this may take a moment.</p>
          )}
        </div>
      ) : records.length === 0 ? (
        <div className="py-16 text-center text-fg-faint text-sm">
          No {activeTab} records.
        </div>
      ) : (
        <div className="kk-card p-0 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border/50">
              <tr className="text-[10px] font-semibold uppercase tracking-wider text-fg-faint">
                <th className="px-3 py-2.5 w-8">
                  {isPendingTab && (
                    <Input variant="unstyled"
                      type="checkbox"
                      aria-label="select all"
                      checked={selectedIds.size === records.length && records.length > 0}
                      onChange={toggleAll}
                      className="rounded accent-accent"
                    />
                  )}
                </th>
                <th className="px-3 py-2.5">Date</th>
                <th className="px-3 py-2.5">Description</th>
                <th className="px-3 py-2.5 text-right">Amount</th>
                <th className="px-3 py-2.5">Type</th>
                <th className="px-3 py-2.5">Confidence</th>
                <th className="px-3 py-2.5 w-24"></th>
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
        </div>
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
