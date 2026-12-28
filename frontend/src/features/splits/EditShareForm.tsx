import { ClassicEditShareForm } from '../../designs/classic/features/splits/ClassicEditShareForm'
import { useDesign } from '../../designs/context'
import { useEditShareFormController } from './useEditShareFormController'

export function EditShareForm(props: Parameters<typeof useEditShareFormController>[0]) {
  const model = useEditShareFormController(props)
  const { renderers } = useDesign()
  const View = renderers?.EditShareForm ?? ClassicEditShareForm
  return <View {...model} />
}
