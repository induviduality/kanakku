import { ClassicPeriodPicker } from '../../../designs/classic/features/period/ClassicPeriodPicker'
import { useDesign } from '../../../designs/context'
import { usePeriodPickerController } from '../../../features/period/usePeriodPickerController'

export default function PeriodPicker(props: Parameters<typeof usePeriodPickerController>[0]) {
  const model = usePeriodPickerController(props)
  const { renderers } = useDesign()
  const View = renderers?.PeriodPicker ?? ClassicPeriodPicker
  return <View {...model} />
}
