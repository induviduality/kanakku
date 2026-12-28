import { ClassicMultiSelect } from '../../../designs/classic/components/ClassicMultiSelect'
import { useDesign } from '../../../designs/context'
import { useMultiSelectController } from './useMultiSelectController'

export function MultiSelect(props: Parameters<typeof useMultiSelectController>[0]) {
  const model = useMultiSelectController(props)
  const { renderers } = useDesign()
  const View = renderers?.MultiSelect ?? ClassicMultiSelect
  return <View {...model} />
}
