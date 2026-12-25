import { SubscriptionForm } from '../features/subscriptions/SubscriptionForm'
import { FormPage } from '../ui/templates/FormPage'
import { useParams, useNavigate, Link } from '@tanstack/react-router'
import {
  useGetSubscription,
  useCreateSubscription,
  usePatchSubscription,
  type SubscriptionCreate,
} from '../api/subscriptions'
import { useToast } from '../lib/toast'

export default function SubscriptionFormPage() {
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

  return (
    <FormPage
      as="div"
      className="p-6 max-w-lg mx-auto"
      back={
        <div className="mb-4">
          <Link to="/subscriptions" className="text-sm text-indigo-600 hover:underline">
            ← Back to subscriptions
          </Link>
        </div>
      }
      heading={
        <h1 className="text-2xl font-bold text-gray-900 mb-6">
          {isEdit ? 'Edit subscription' : 'New subscription'}
        </h1>
      }
    >
      <SubscriptionForm
        initial={existing}
        variant="page"
        isLoading={isLoading}
        onSubmit={handleSubmit}
        submitLabel={isEdit ? 'Save' : 'Create'}
        cancel={<Link to="/subscriptions" className="rounded px-4 py-2 text-sm text-gray-600 hover:bg-gray-100">Cancel</Link>}
      />
    </FormPage>
  )
}
