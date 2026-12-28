import { ClassicAddContributionForm } from '../../designs/classic/features/piggy-banks/ClassicAddContributionForm'
import { useDesign } from '../../designs/context'
import { useAddContributionFormController } from './useAddContributionFormController'

export function AddContributionForm(props: Parameters<typeof useAddContributionFormController>[0]) {
  const model = useAddContributionFormController(props)
  const { renderers } = useDesign()
  const View = renderers?.AddContributionForm ?? ClassicAddContributionForm
  return <View {...model} />
}
