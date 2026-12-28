import { usePiggyBankFormController } from './usePiggyBankFormController'
import { useNavigate,useParams } from '@tanstack/react-router'
import {
useCreatePiggyBank,
useGetPiggyBank,
usePatchPiggyBank,
type PiggyBankCreate,
} from '../../api/piggy_banks'
import { useToast } from '../../lib/toast'

export function usePiggyBankFormPageController() {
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
  const form = usePiggyBankFormController({
    initial: existing,
    variant: 'page',
    isLoading,
    onSubmit: handleSubmit,
    submitLabel: isEdit ? 'Save' : 'Create',
    cancel: null,
  })
  return { isEdit, form }
}

export type PiggyBankFormPageModel = ReturnType<typeof usePiggyBankFormPageController>
