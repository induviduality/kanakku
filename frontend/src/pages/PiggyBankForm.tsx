import { PiggyBankForm } from '../features/piggy-banks/PiggyBankForm'
import { FormPage } from '../ui/templates/FormPage'
import { useParams, useNavigate, Link } from '@tanstack/react-router'
import {
  useGetPiggyBank,
  useCreatePiggyBank,
  usePatchPiggyBank,
  type PiggyBankCreate,
} from '../api/piggy_banks'
import { useToast } from '../lib/toast'

export default function PiggyBankFormPage() {
  const { piggyId } = useParams({ strict: false }) as { piggyId?: string }
  const navigate = useNavigate()
  const isEdit = !!piggyId

  const { data: existing } = useGetPiggyBank(piggyId ?? null)
  const createMutation = useCreatePiggyBank()
  const patchMutation = usePatchPiggyBank()
  const { toast } = useToast()

  const isLoading = createMutation.isPending || patchMutation.isPending

  function handleSubmit(data: PiggyBankCreate) {
    if (isEdit && piggyId) {
      patchMutation.mutate(
        { id: piggyId, patch: data },
        {
          onSuccess: () => { toast('Savings goal updated.'); void navigate({ to: `/piggy-banks/${piggyId}` }) },
          onError: () => toast('Failed to update savings goal. Please try again.', 'error'),
        },
      )
    } else {
      createMutation.mutate(data, {
        onSuccess: (pig) => { toast('Savings goal created.'); void navigate({ to: `/piggy-banks/${pig.id}` }) },
        onError: () => toast('Failed to create savings goal. Please try again.', 'error'),
      })
    }
  }

  return (
    <FormPage
      as="div"
      className="p-6 max-w-lg mx-auto"
      back={
        <div className="mb-4">
          <Link to="/piggy-banks" className="text-sm text-indigo-600 hover:underline">
            ← Back to savings goals
          </Link>
        </div>
      }
      heading={
        <h1 className="text-2xl font-bold text-gray-900 mb-6">
          {isEdit ? 'Edit savings goal' : 'New savings goal'}
        </h1>
      }
    >
      <PiggyBankForm
        initial={existing}
        variant="page"
        isLoading={isLoading}
        onSubmit={handleSubmit}
        submitLabel={isEdit ? 'Save' : 'Create'}
        cancel={<Link to="/piggy-banks" className="rounded px-4 py-2 text-sm text-gray-600 hover:bg-gray-100">Cancel</Link>}
      />
    </FormPage>
  )
}
