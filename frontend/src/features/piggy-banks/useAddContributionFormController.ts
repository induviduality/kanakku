import { useState } from 'react'
import { useAddContribution,type ContributionCreate,type ContributionType } from '../../api/piggy_banks'
import { useToast } from '../../lib/toast'

export function useAddContributionFormController({
  piggyId,
  onDone,
}: {
  piggyId: string
  onDone: () => void
}) {
  const addMutation = useAddContribution()
  const { toast } = useToast()
  const [txnId, setTxnId] = useState('')
  const [type, setType] = useState<ContributionType>('expense')
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const body: ContributionCreate = {
      transaction_id: txnId,
      contribution_type: type,
      amount,
      date,
    }
    addMutation.mutate({ piggyId, body }, {
      onSuccess: () => { onDone(); setTxnId(''); toast('Contribution added.') },
      onError: () => toast('Failed to add contribution. Please try again.', 'error'),
    })
  }

  return {
    handleSubmit,
    txnId,
    setTxnId,
    type,
    setType,
    amount,
    setAmount,
    date,
    setDate,
    onDone,
    isPending: addMutation.isPending,
  }
}

export type AddContributionFormModel = ReturnType<typeof useAddContributionFormController>
