import { ReviewPage } from '../ui/templates/ReviewPage'
import { Button } from '../ui/atoms/Button'
import { Input } from '../ui/atoms/Input'
import { Select } from '../ui/atoms/Select'
import { useState } from 'react'
import { Link, useParams } from '@tanstack/react-router'
import {
  useGetImportBatch,
  useGetImportRecords,
  usePatchRecord,
  usePatchBatch,
  useConfirmRecords,
  useRejectRecords,
  useReplaceExisting,
  useTransferSuggestions,
  type RawImportRecord,
  type RecordStatus,
  type TransferSuggestion,
} from '../api/imports'
import { useTransaction } from '../api/transactions'
import { useAccounts, type Account } from '../api/accounts'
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

const CONFIDENCE_CLS: Record<string, string> = {
  high:   'text-positive-dim',
  medium: 'text-warning-dim',
  low:    'text-negative-dim',
}

function parsedField(record: RawImportRecord, field: string): string {
  const val = record.parsed_json?.[field]
  return val != null ? String(val) : ''
}

function getDuplicateIds(record: RawImportRecord): string[] {
  const ids = record.parsed_json?.['_duplicate_transaction_ids']
  return Array.isArray(ids) ? ids as string[] : []
}

// ── Duplicate resolution modal ────────────────────────────────────────────────

function MatchedTransaction({ txnId }: { txnId: string }) {
  const { data: txn, isLoading } = useTransaction(txnId)
  if (isLoading) return <p className="text-xs text-fg-faint animate-pulse">Loading…</p>
  if (!txn) return <p className="text-xs text-negative-dim">Transaction not found</p>
  return (
    <div className="rounded border border-border/50 bg-surface-2 px-3 py-2 text-xs space-y-0.5">
      <p className="font-medium text-fg">{txn.description || '—'}</p>
      <p className="text-fg-muted kk-mono">
        {txn.transacted_at.slice(0, 10)} · ₹{Number(txn.amount).toLocaleString('en-IN')}
        <span className={`ml-2 ${txn.type === 'income' ? 'text-positive-dim' : 'text-negative-dim'}`}>
          {txn.type}
        </span>
      </p>
    </div>
  )
}

function DuplicateResolveModal({
  record,
  batchId,
  accountId,
  onClose,
}: {
  record: RawImportRecord
  batchId: string
  accountId: string | null
  onClose: () => void
}) {
  const patchMutation = usePatchRecord(batchId)
  const confirmMutation = useConfirmRecords(batchId)
  const replaceMutation = useReplaceExisting(batchId)
  const duplicateIds = getDuplicateIds(record)
  const { toast } = useToast()
  const [replaceConfirmOpen, setReplaceConfirmOpen] = useState(false)

  function handleKeepExisting() {
    patchMutation.mutate(
      { recordId: record.id, patch: { status: 'rejected' } },
      {
        onSuccess: () => { toast('Import record rejected.'); onClose() },
        onError: () => toast('Failed to reject record. Please try again.', 'error'),
      },
    )
  }

  function handleImportSeparate() {
    confirmMutation.mutate(
      { record_ids: [record.id], force: true },
      {
        onSuccess: () => { toast('Transaction imported.'); onClose() },
        onError: () => toast('Failed to confirm transaction. Please try again.', 'error'),
      },
    )
  }

  function handleReplace() {
    replaceMutation.mutate(
      { recordId: record.id, body: { transaction_ids: duplicateIds } },
      {
        onSuccess: () => { setReplaceConfirmOpen(false); toast('Transaction replaced.'); onClose() },
        onError: () => toast('Failed to replace transaction. Please try again.', 'error'),
      },
    )
  }

  const isBusy = patchMutation.isPending || confirmMutation.isPending || replaceMutation.isPending
  const noAccount = !accountId

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="bg-surface rounded-xl shadow-xl w-full max-w-lg border border-border/50">
        <div className="px-5 py-4 border-b border-border/50">
          <h2 className="font-semibold text-fg text-base">Resolve duplicate</h2>
          <p className="text-xs text-fg-faint mt-0.5">
            This imported transaction may already exist in your records.
          </p>
        </div>

        <div className="px-5 py-4 space-y-4">
          {/* Import record */}
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-fg-faint mb-1.5">
              Imported transaction
            </p>
            <div className="rounded border border-accent/30 bg-accent/5 px-3 py-2 text-xs space-y-0.5">
              <p className="font-medium text-fg">{parsedField(record, 'description') || '—'}</p>
              <p className="text-fg-muted kk-mono">
                {parsedField(record, 'date')} · ₹{Number(parsedField(record, 'amount')).toLocaleString('en-IN')}
                <span className={`ml-2 ${parsedField(record, 'type') === 'income' ? 'text-positive-dim' : 'text-negative-dim'}`}>
                  {parsedField(record, 'type') || 'expense'}
                </span>
              </p>
            </div>
          </div>

          {/* Matched existing transactions */}
          {duplicateIds.length > 0 && (
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-fg-faint mb-1.5">
                Matching existing {duplicateIds.length === 1 ? 'transaction' : 'transactions'}
              </p>
              <div className="space-y-1.5">
                {duplicateIds.map(id => <MatchedTransaction key={id} txnId={id} />)}
              </div>
            </div>
          )}

          {/* Actions */}
          {noAccount && (
            <p className="text-xs text-warning-dim bg-warning/5 border border-warning/20 rounded-lg px-3 py-2">
              Select an account on the batch before importing.
            </p>
          )}
          <div className="space-y-2 pt-1">
            <Button variant="unstyled"
              onClick={handleKeepExisting}
              disabled={isBusy}
              className="w-full text-left rounded-lg border border-border/50 px-4 py-3 text-sm hover:bg-surface-2 transition-colors disabled:opacity-50"
            >
              <p className="font-medium text-fg">Keep existing</p>
              <p className="text-xs text-fg-faint mt-0.5">Discard the import — keep the transaction already in your records.</p>
            </Button>

            <Button variant="unstyled"
              onClick={handleImportSeparate}
              disabled={isBusy || noAccount}
              title={noAccount ? 'Select an account first' : undefined}
              className="w-full text-left rounded-lg border border-warning/40 bg-warning/5 px-4 py-3 text-sm hover:bg-warning/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <p className="font-medium text-fg">Import as separate transaction</p>
              <p className="text-xs text-warning-dim mt-0.5">
                Creates an additional transaction. This may cause account balance discrepancies.
              </p>
            </Button>

            {duplicateIds.length > 0 && (
              <Button variant="unstyled"
                onClick={() => setReplaceConfirmOpen(true)}
                disabled={isBusy || noAccount}
                title={noAccount ? 'Select an account first' : undefined}
                className="w-full text-left rounded-lg border border-negative/30 bg-negative/5 px-4 py-3 text-sm hover:bg-negative/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <p className="font-medium text-fg">Replace existing</p>
                <p className="text-xs text-negative-dim mt-0.5">
                  Soft-deletes the matched {duplicateIds.length === 1 ? 'transaction' : 'transactions'} and imports this one in its place.
                </p>
              </Button>
            )}
          </div>
        </div>

        <div className="px-5 py-3 border-t border-border/50 flex justify-end">
          <Button variant="ghost" onClick={onClose} className="text-sm">Cancel</Button>
        </div>
      </div>

      <ConfirmDialog
        open={replaceConfirmOpen}
        title="Replace existing transaction"
        description={`This will soft-delete the matched ${duplicateIds.length === 1 ? 'transaction' : 'transactions'} and import this one in its place. This can be undone within 30 days.`}
        confirmLabel="Replace"
        isDestructive
        onConfirm={handleReplace}
        onCancel={() => setReplaceConfirmOpen(false)}
      />
    </div>
  )
}

// ── Record row ────────────────────────────────────────────────────────────────

function RecordRow({
  record,
  batchId,
  accounts,
  sourceAccountId,
  suggestion,
  selected,
  onToggle,
  onResolve,
}: {
  record: RawImportRecord
  batchId: string
  accounts: Account[]
  sourceAccountId: string | null
  suggestion?: TransferSuggestion
  selected: boolean
  onToggle: () => void
  onResolve?: () => void
}) {
  const patchMutation = usePatchRecord(batchId)
  const { toast } = useToast()
  const [editing, setEditing] = useState(false)
  const [editingName, setEditingName] = useState(false)
  const [description, setDescription] = useState(parsedField(record, 'description'))
  const [amount, setAmount] = useState(parsedField(record, 'amount'))
  const [type, setType] = useState(parsedField(record, 'type') || 'expense')
  const [toAccountId, setToAccountId] = useState(parsedField(record, 'to_account_id'))

  // Candidate destinations for a transfer = every account except the one the
  // statement was imported into (the money's source).
  const destAccounts = accounts.filter(a => a.id !== sourceAccountId)
  const toDest = accounts.find(a => a.id === parsedField(record, 'to_account_id'))

  function saveEdit() {
    // Drop _import_error and any stale to_account_id; the latter is re-added
    // below only when the record is actually a transfer.
    const { _import_error, to_account_id: _staleTo, ...rest } = record.parsed_json ?? {}
    void _import_error; void _staleTo
    if (type === 'transfer' && !toAccountId) {
      toast('Pick a destination account for the transfer.', 'error')
      return
    }
    patchMutation.mutate(
      {
        recordId: record.id,
        patch: {
          parsed_json: {
            ...rest, description, amount, type,
            ...(type === 'transfer' ? { to_account_id: toAccountId } : {}),
          },
          // Re-queue a fixed-up failed record so it's picked up by Confirm again.
          ...(record.status === 'failed' && { status: 'pending' }),
        },
      },
      {
        onSuccess: () => { setEditing(false); toast('Changes saved.') },
        onError: () => toast('Failed to save changes. Please try again.', 'error'),
      },
    )
  }

  // One-click acceptance of the "this debit is really a card bill payment"
  // hint: retype to a transfer into the matched liability account.
  function applySuggestion() {
    if (!suggestion) return
    const { _import_error, ...rest } = record.parsed_json ?? {}
    void _import_error
    patchMutation.mutate(
      {
        recordId: record.id,
        patch: {
          parsed_json: { ...rest, type: 'transfer', to_account_id: suggestion.to_account_id },
        },
      },
      {
        onSuccess: () => toast('Linked as transfer.'),
        onError: () => toast('Failed to link as transfer. Please try again.', 'error'),
      },
    )
  }

  function saveNameEdit() {
    const current = parsedField(record, 'description')
    if (description === current) { setEditingName(false); return }
    patchMutation.mutate(
      { recordId: record.id, patch: { parsed_json: { ...record.parsed_json, description } } },
      {
        onSuccess: () => { setEditingName(false); toast('Changes saved.') },
        onError: () => { toast('Failed to save name. Please try again.', 'error'); setEditingName(false) },
      },
    )
  }

  const isFailed = record.status === 'failed'
  const isPending = record.status === 'pending' || record.status === 'duplicate' || isFailed
  const isSelectable = record.status === 'pending' || record.status === 'duplicate'
  const txnType = parsedField(record, 'type') || 'expense'
  const importError = parsedField(record, '_import_error')

  return (
    <tr className={`border-b border-border/50 hover:bg-surface-2/40 transition-colors ${isFailed ? 'bg-negative/5' : ''}`}>
      <td className="px-3 py-2.5">
        {isSelectable && (
          <Input variant="unstyled"
            type="checkbox"
            aria-label={`select record ${record.id}`}
            checked={selected}
            onChange={onToggle}
            className="rounded accent-accent"
          />
        )}
      </td>
      <td className="px-3 py-2.5 text-xs text-fg-muted whitespace-nowrap kk-mono">
        {parsedField(record, 'date')}
      </td>
      <td className="px-3 py-2.5 text-sm max-w-[280px]">
        {editing ? (
          <Input
            value={description}
            onChange={e => setDescription(e.target.value)}
            className="h-7 text-xs"
          />
        ) : editingName ? (
          <Input
            autoFocus
            value={description}
            onChange={e => setDescription(e.target.value)}
            onBlur={saveNameEdit}
            onKeyDown={e => {
              if (e.key === 'Enter') { e.preventDefault(); saveNameEdit() }
              if (e.key === 'Escape') { setDescription(parsedField(record, 'description')); setEditingName(false) }
            }}
            className="h-7 text-xs w-full"
          />
        ) : (
          <>
            <span
              className={`text-fg truncate block ${isPending ? 'cursor-text' : ''}`}
              onDoubleClick={() => isPending && setEditingName(true)}
              title={isPending ? 'Double-click to edit name' : undefined}
            >
              {parsedField(record, 'description') || '—'}
            </span>
            {isFailed && importError && (
              <span className="text-xs text-negative-dim block mt-0.5" role="alert">
                {importError}
              </span>
            )}
          </>
        )}
      </td>
      <td className="px-3 py-2.5 text-right">
        {editing ? (
          <Input
            type="number"
            step="0.01"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            className="h-7 text-xs w-28 text-right"
          />
        ) : (
          <span className="text-sm font-medium kk-mono text-fg">
            ₹{Number(parsedField(record, 'amount')).toLocaleString('en-IN')}
          </span>
        )}
      </td>
      <td className="px-3 py-2.5">
        {editing ? (
          <div className="flex flex-col gap-1">
            <Select
              value={type}
              onChange={e => setType(e.target.value)}
              className="h-7 text-xs w-36"
            >
              <option value="expense">expense</option>
              <option value="income">income</option>
              <option value="transfer">transfer</option>
              <option value="opening_balance">opening balance</option>
            </Select>
            {type === 'transfer' && (
              <Select
                aria-label="destination account"
                value={toAccountId}
                onChange={e => setToAccountId(e.target.value)}
                className="h-7 text-xs w-36"
              >
                <option value="">To account…</option>
                {destAccounts.map(a => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </Select>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-0.5 items-start">
            <span className={`kk-chip ${
              txnType === 'income' ? 'kk-chip-positive' :
              txnType === 'opening_balance' ? 'kk-chip-accent' :
              txnType === 'transfer' ? 'kk-chip-accent' :
              'kk-chip-negative'
            }`}>
              {txnType === 'opening_balance' ? 'opening bal.' : txnType}
            </span>
            {txnType === 'transfer' && toDest && (
              <span className="text-[11px] text-fg-faint">→ {toDest.name}</span>
            )}
          </div>
        )}
      </td>
      <td className="px-3 py-2.5 text-xs">
        {record.confidence && (
          <span className={`font-medium ${CONFIDENCE_CLS[record.confidence] ?? 'text-fg-faint'}`}>
            {record.confidence}
          </span>
        )}
      </td>
      <td className="px-3 py-2.5">
        {isPending && (
          editing ? (
            <div className="flex gap-1">
              <Button
                onClick={saveEdit}
                disabled={patchMutation.isPending}
                className="h-7 text-xs px-2 disabled:opacity-50"
              >
                Save
              </Button>
              <Button variant="ghost" onClick={() => setEditing(false)} className="h-7 text-xs px-2">
                Cancel
              </Button>
            </div>
          ) : (
            <div className="flex gap-1.5 items-center">
              {record.status === 'duplicate' && onResolve ? (
                <Button variant="unstyled"
                  onClick={onResolve}
                  className="text-xs font-medium text-warning-dim hover:underline whitespace-nowrap"
                >
                  Resolve
                </Button>
              ) : (
                <Button variant="unstyled" onClick={() => setEditing(true)} className="text-xs text-accent hover:underline">
                  Edit
                </Button>
              )}
              {suggestion && txnType === 'expense' && (
                <Button variant="unstyled"
                  onClick={applySuggestion}
                  disabled={patchMutation.isPending}
                  title="This debit matches a recent credit on your card/loan — likely the bill payment."
                  className="text-xs font-medium text-accent hover:underline whitespace-nowrap disabled:opacity-50"
                >
                  ↔ Transfer to {suggestion.to_account_name}?
                </Button>
              )}
            </div>
          )
        )}
      </td>
    </tr>
  )
}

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
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          <span className="text-xs text-fg-faint">
            {selectedIds.size > 0 ? `${selectedIds.size} selected` : `${records.length} records`}
          </span>
          <Button
            onClick={() => confirmSelected(false)}
            disabled={confirmMutation.isPending || !batch.account_id}
            title={!batch.account_id ? 'Select an account first' : undefined}
            className="disabled:opacity-50 disabled:cursor-not-allowed"
          >
            ✓ Confirm
          </Button>
          {hasDuplicates && (
            <Button variant="ghost"
              onClick={() => confirmSelected(true)}
              disabled={confirmMutation.isPending || !batch.account_id}
              title={!batch.account_id ? 'Select an account first' : undefined}
              className="disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Force confirm all
            </Button>
          )}
          <Button variant="destructive"
            onClick={() => setRejectConfirmOpen(true)}
            disabled={rejectMutation.isPending}
            className="disabled:opacity-50"
          >
            ✕ Reject
          </Button>
        </div>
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
