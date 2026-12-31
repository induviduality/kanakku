import { useState } from 'react'
import { useConfirmRecords,usePatchRecord,useReplaceExisting,type RawImportRecord } from '../../api/imports'
import { useToast } from '../../lib/toast'
import { getDuplicateIds } from './importFields'

export function useDuplicateResolveModalController({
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
  return {
    onClose,
    replaceConfirmOpen,
    duplicateIds,
    handleReplace,
    setReplaceConfirmOpen,
    record,
    noAccount,
    handleKeepExisting,
    isBusy,
    handleImportSeparate,
  }
}

export type DuplicateResolveModalModel = ReturnType<typeof useDuplicateResolveModalController>
