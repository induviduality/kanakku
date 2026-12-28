import { useState } from 'react'
import type { PotentialDuplicateGroup } from '../../api/disputes'
import { useDeleteTransaction } from '../../api/transactions'
import { getErrorDetail } from '../../lib/api-client'
import { useToast } from '../../lib/toast'

export function useDisputeResolveModalController({
  group,
  onClose,
  onKeptOne,
}: {
  group: PotentialDuplicateGroup
  onClose: () => void
  onKeptOne: () => void
}) {
  const deleteTxn = useDeleteTransaction()
  const { toast } = useToast()
  const [busy, setBusy] = useState(false)
  const [confirmKeepId, setConfirmKeepId] = useState<string | null>(null)
  const [blockedMessage, setBlockedMessage] = useState<string | null>(null)

  async function handleKeep(keepId: string) {
    setBusy(true)
    const toDelete = group.transactions.filter((t) => t.id !== keepId)
    try {
      for (const txn of toDelete) {
        await deleteTxn.mutateAsync(txn.id)
      }
      toast('Duplicate moved to bin.')
      onKeptOne()
    } catch (err) {
      if (err instanceof Response && err.status === 409) {
        setBlockedMessage(await getErrorDetail(err, 'This transaction cannot be deleted.'))
      } else {
        toast('Failed to delete transaction. Please try again.', 'error')
      }
      setBusy(false)
    }
  }
  return {
    onClose,
    busy,
    confirmKeepId,
    group,
    handleKeep,
    setConfirmKeepId,
    blockedMessage,
    setBlockedMessage,
  }
}

export type DisputeResolveModalModel = ReturnType<typeof useDisputeResolveModalController>
