import { useSubscriptionFormController } from './useSubscriptionFormController'
import { useState } from 'react'
import {
useCreateSubscription,
useDeleteSubscription,
useGetSubscriptions,
type Subscription,
} from '../../api/subscriptions'
import { useToast } from '../../lib/toast'

export function useSubscriptionsPageController() {
  const { data: subscriptions, isLoading } = useGetSubscriptions()
  const createMutation = useCreateSubscription()
  const deleteMutation = useDeleteSubscription()
  const { toast } = useToast()
  const [showForm, setShowForm] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Subscription | null>(null)
  function createSubscription(data: Parameters<typeof createMutation.mutate>[0]) {
    createMutation.mutate(data, {
      onSuccess: () => { setShowForm(false); toast('Subscription created.') },
      onError: () => toast('Failed to create subscription. Please try again.', 'error'),
    })
  }

  function confirmDelete() {
    if (!deleteTarget) return
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => { setDeleteTarget(null); toast('Subscription deleted.') },
      onError: () => toast('Failed to delete subscription. Please try again.', 'error'),
    })
  }

  const form = useSubscriptionFormController({
    variant: 'inline',
    isLoading: createMutation.isPending,
    onSubmit: createSubscription,
    submitLabel: 'Add',
    cancel: null,
    active: showForm,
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
    subscriptions,
    setDeleteTarget,
    deleteTarget,
  }
}

export type SubscriptionsPageModel = ReturnType<typeof useSubscriptionsPageController>
