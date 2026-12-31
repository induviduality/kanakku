import { useState } from 'react'
import { usePatchShare,type SplitShare } from '../../api/splits'
import { useToast } from '../../lib/toast'

export function useEditShareFormController({
  share,
  splitId,
  payeeOptions,
  onCreatePayee,
  onDone,
}: {
  share: SplitShare
  splitId: string
  payeeOptions: Array<{ id: string; label: string }>
  onCreatePayee: (name: string) => Promise<{ id: string; label: string }>
  onDone: () => void
}) {
  const patch = usePatchShare(splitId)
  const { toast } = useToast()
  const [payeeId, setPayeeId] = useState<string | null>(share.payee_id ?? null)
  const [amount, setAmount] = useState(share.amount)
  const [error, setError] = useState('')

  async function handleSave() {
    setError('')
    if (!amount || Number(amount) <= 0) { setError('Amount must be positive'); return }
    try {
      await patch.mutateAsync({ shareId: share.id, patch: { amount, payee_id: payeeId ?? null } })
      onDone()
      toast('Share updated.')
    } catch {
      setError('Save failed. Check that payee is not already on another share.')
      toast('Failed to update share. Please try again.', 'error')
    }
  }

  return {
    payeeOptions, payeeId, setPayeeId, onCreatePayee,
    amount, setAmount, error, onDone, handleSave, saving: patch.isPending,
  }
}

export type EditShareFormModel = ReturnType<typeof useEditShareFormController>
