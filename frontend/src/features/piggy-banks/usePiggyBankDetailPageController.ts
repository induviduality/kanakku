import { useNavigate,useParams } from '@tanstack/react-router'
import { useState } from 'react'
import {
useDeletePiggyBank,
useGetContributions,
useGetPiggyBank,
useRemoveContribution,
} from '../../api/piggy_banks'
import { useToast } from '../../lib/toast'

export function usePiggyBankDetailPageController() {
  const { piggyId } = useParams({ strict: false }) as { piggyId: string }
  const navigate = useNavigate()
  const { data: pig, isLoading: pigLoading } = useGetPiggyBank(piggyId)
  const { data: contributions = [], isLoading: contribLoading } = useGetContributions(piggyId)
  const removeMutation = useRemoveContribution()
  const deleteMutation = useDeletePiggyBank()
  const { toast } = useToast()
  const [showForm, setShowForm] = useState(false)
  const [removeTarget, setRemoveTarget] = useState<string | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  function confirmRemoveContribution() {
    if (!pig || !removeTarget) return
    removeMutation.mutate(
      { piggyId: pig.id, contribId: removeTarget },
      {
        onSuccess: () => { setRemoveTarget(null); toast('Contribution removed.') },
        onError: () => toast('Failed to remove contribution. Please try again.', 'error'),
      },
    )
  }

  function confirmDelete() {
    if (!pig) return
    deleteMutation.mutate(pig.id, {
      onSuccess: () => { toast('Piggy bank deleted.'); navigate({ to: '/piggy-banks' }) },
      onError: () => toast('Failed to delete piggy bank. Please try again.', 'error'),
    })
  }

  return {
    confirmDelete,
    confirmRemoveContribution,
    pigLoading,
    pig,
    setDeleteOpen,
    showForm,
    setShowForm,
    contribLoading,
    contributions,
    setRemoveTarget,
    removeTarget,
    deleteOpen,
  }
}

export type PiggyBankDetailPageModel = ReturnType<typeof usePiggyBankDetailPageController>
