import { useState } from 'react'
import type { Account } from '../../api/accounts'
import { usePatchRecord,type RawImportRecord,type TransferSuggestion } from '../../api/imports'
import { useToast } from '../../lib/toast'
import { parsedField } from './importFields'

export function useRecordRowController({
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
  return {
    isFailed,
    isSelectable,
    record,
    selected,
    onToggle,
    editing,
    description,
    setDescription,
    editingName,
    saveNameEdit,
    setEditingName,
    isPending,
    importError,
    amount,
    setAmount,
    type,
    setType,
    toAccountId,
    setToAccountId,
    destAccounts,
    txnType,
    toDest,
    saveEdit,
    patchMutationPending: patchMutation.isPending,
    setEditing,
    onResolve,
    suggestion,
    applySuggestion,
  }
}

export type RecordRowModel = ReturnType<typeof useRecordRowController>
