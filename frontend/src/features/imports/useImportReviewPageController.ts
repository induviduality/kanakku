import { useParams } from '@tanstack/react-router'
import { useState } from 'react'
import { useAccounts } from '../../api/accounts'
import {
useConfirmRecords,
useGetImportBatch,
useGetImportRecords,
usePatchBatch,
useRejectRecords,
useTransferSuggestions,
type RawImportRecord,
type RecordStatus,
} from '../../api/imports'
import { useToast } from '../../lib/toast'

const TABS: { status: RecordStatus; label: string }[] = [
  { status: 'pending',   label: 'Pending' },
  { status: 'confirmed', label: 'Confirmed' },
  { status: 'rejected',  label: 'Rejected' },
  { status: 'duplicate', label: 'Duplicate' },
  { status: 'failed',    label: 'Failed' },
]

export function useImportReviewPageController() {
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
  function updateAccount(accountId: string) {
    patchBatchMutation.mutate({ account_id: accountId || null }, {
      onSuccess: () => toast('Account updated.'),
      onError: () => toast('Failed to update account. Please try again.', 'error'),
    })
  }

  const hasDuplicates = activeTab === 'duplicate'
  const isFailedTab = activeTab === 'failed'
  const isPendingTab = activeTab === 'pending' || hasDuplicates
  const pendingRemaining = batch ? batch.total_parsed - batch.total_confirmed - batch.total_rejected : 0

  return {
    hasDuplicates,
    isFailedTab,
    isPendingTab,
    pendingRemaining,
    updateAccount,
    batchLoading,
    batch,
    activeTab,
    patchBatchMutationPending: patchBatchMutation.isPending,
    accounts,
    TABS,
    setActiveTab,
    setSelectedIds,
    records,
    selectedIds,
    confirmMutationPending: confirmMutation.isPending,
    rejectMutationPending: rejectMutation.isPending,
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
  }
}

export type ImportReviewPageModel = ReturnType<typeof useImportReviewPageController>
