import { useSubscriptionFormController } from './useSubscriptionFormController'
import { useNavigate,useParams } from '@tanstack/react-router'
import {
useCreateSubscription,
useGetSubscription,
usePatchSubscription,
type SubscriptionCreate,
} from '../../api/subscriptions'
import { useToast } from '../../lib/toast'

export function useSubscriptionFormPageController() {
  const { subId } = useParams({ strict: false }) as { subId?: string }
  const navigate = useNavigate()
  const isEdit = !!subId

  const { data: existing } = useGetSubscription(subId ?? null)
  const createMutation = useCreateSubscription()
  const patchMutation = usePatchSubscription()
  const { toast } = useToast()

  const isLoading = createMutation.isPending || patchMutation.isPending

  function handleSubmit(data: SubscriptionCreate) {
    if (isEdit && subId) {
      patchMutation.mutate(
        { id: subId, patch: data },
        {
          onSuccess: () => { toast('Subscription updated.'); void navigate({ to: `/subscriptions/${subId}` }) },
          onError: () => toast('Failed to update subscription. Please try again.', 'error'),
        },
      )
    } else {
      createMutation.mutate(data, {
        onSuccess: (sub) => { toast('Subscription created.'); void navigate({ to: `/subscriptions/${sub.id}` }) },
        onError: () => toast('Failed to create subscription. Please try again.', 'error'),
      })
    }
  }
  const form = useSubscriptionFormController({
    initial: existing,
    variant: 'page',
    isLoading,
    onSubmit: handleSubmit,
    submitLabel: isEdit ? 'Save' : 'Create',
    cancel: null,
  })
  return { isEdit, form }
}

export type SubscriptionFormPageModel = ReturnType<typeof useSubscriptionFormPageController>
