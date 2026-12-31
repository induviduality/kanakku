import { usePiggyBankFormController } from './usePiggyBankFormController'
import { useState } from 'react'
import {
useCreatePiggyBank,
useDeletePiggyBank,
useGetPiggyBanks,
type PiggyBank,
} from '../../api/piggy_banks'
import { useToast } from '../../lib/toast'

export function usePiggyBanksPageController() {
  const { data: piggyBanks, isLoading } = useGetPiggyBanks()
  const createMutation = useCreatePiggyBank()
  const deleteMutation = useDeletePiggyBank()
  const { toast } = useToast()
  const [showForm, setShowForm] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<PiggyBank | null>(null)
  const [drawerPiggyId, setDrawerPiggyId] = useState<string | null>(null)
  function createPiggyBank(data: Parameters<typeof createMutation.mutate>[0]) {
    createMutation.mutate(data, {
      onSuccess: () => { setShowForm(false); toast('Piggy bank created.') },
      onError: () => toast('Failed to create piggy bank. Please try again.', 'error'),
    })
  }

  function confirmDelete() {
    if (!deleteTarget) return
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => { setDeleteTarget(null); toast('Piggy bank deleted.') },
      onError: () => toast('Failed to delete piggy bank. Please try again.', 'error'),
    })
  }

  const form = usePiggyBankFormController({
    variant: 'inline',
    isLoading: createMutation.isPending,
    onSubmit: createPiggyBank,
    submitLabel: 'Add',
    cancel: null,
  })

  function openForm() {
    form.resetDraft()
    setShowForm(true)
  }

  return {
    form,
    openForm,
    confirmDelete,
    isLoading,
    setShowForm,
    showForm,
    piggyBanks,
    setDrawerPiggyId,
    setDeleteTarget,
    deleteTarget,
    drawerPiggyId,
  }
}

export type PiggyBanksPageModel = ReturnType<typeof usePiggyBanksPageController>
