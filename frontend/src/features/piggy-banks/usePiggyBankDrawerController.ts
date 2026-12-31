import { useState } from 'react'
import { useDeletePiggyBank,useGetContributions,useGetPiggyBank,useRemoveContribution } from '../../api/piggy_banks'
import { useToast } from '../../lib/toast'

interface Props {
  piggyId: string | null
  onClose: () => void
}

export function usePiggyBankDrawerController({ piggyId, onClose }: Props) {
  const { data: pig, isLoading } = useGetPiggyBank(piggyId)
  const { data: contributions = [], isLoading: contribLoading } = useGetContributions(piggyId)
  const remove = useRemoveContribution()
  const deletePiggy = useDeletePiggyBank()
  const { toast } = useToast()
  const [removeTarget, setRemoveTarget] = useState<string | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  function confirmRemoveContribution() {
    if (!pig || !removeTarget) return
    remove.mutate(
      { piggyId: pig.id, contribId: removeTarget },
      {
        onSuccess: () => { setRemoveTarget(null); toast('Contribution removed.') },
        onError: () => toast('Failed to remove contribution. Please try again.', 'error'),
      },
    )
  }

  function confirmDelete() {
    if (!pig) return
    deletePiggy.mutate(pig.id, {
      onSuccess: () => { setDeleteOpen(false); onClose(); toast('Piggy bank deleted.') },
      onError: () => toast('Failed to delete piggy bank. Please try again.', 'error'),
    })
  }

  return {
    confirmDelete,
    confirmRemoveContribution,
    piggyId,
    onClose,
    pig,
    isLoading,
    contributions,
    contribLoading,
    setRemoveTarget,
    setDeleteOpen,
    removeTarget,
    deleteOpen,
  }
}

export type PiggyBankDrawerModel = ReturnType<typeof usePiggyBankDrawerController>
