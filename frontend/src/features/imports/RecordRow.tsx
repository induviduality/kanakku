import { useState } from 'react'
import { usePatchRecord, type RawImportRecord, type TransferSuggestion } from '../../api/imports'
import type { Account } from '../../api/accounts'
import { Button } from '../../ui/atoms/Button'
import { Input } from '../../ui/atoms/Input'
import { Select } from '../../ui/atoms/Select'
import { useToast } from '../../lib/toast'
import { parsedField } from './importFields'

const CONFIDENCE_CLS: Record<string, string> = {
  high:   'text-positive-dim',
  medium: 'text-warning-dim',
  low:    'text-negative-dim',
}

export function RecordRow({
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
