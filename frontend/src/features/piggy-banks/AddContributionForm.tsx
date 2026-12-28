import { useRenderer } from '../../designs/useRenderer'
import { useAddContributionFormController } from './useAddContributionFormController'
import { ClassicAddContributionForm } from '../../designs/classic/features/piggy-banks/ClassicAddContributionForm'

export function AddContributionForm(props: Parameters<typeof useAddContributionFormController>[0]) {
  const model = useAddContributionFormController(props)
  const View = useRenderer('AddContributionForm', ClassicAddContributionForm)
  return <View {...model} />
}
