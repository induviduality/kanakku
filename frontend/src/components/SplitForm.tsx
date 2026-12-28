import { ClassicSplitForm } from '../designs/classic/features/splits/ClassicSplitForm'
import { useDesign } from '../designs/context'
import { useSplitFormController } from '../features/splits/useSplitFormController'

export function SplitForm(props: Parameters<typeof useSplitFormController>[0]) {
  const model = useSplitFormController(props)
  const { renderers } = useDesign()
  const View = renderers?.SplitForm ?? ClassicSplitForm
  return <View {...model} />
}
