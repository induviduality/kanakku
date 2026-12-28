import { ClassicMultiAutocomplete } from '../../../designs/classic/components/ClassicMultiAutocomplete'
import { useDesign } from '../../../designs/context'
import { useMultiAutocompleteController } from './useMultiAutocompleteController'

export default function MultiAutocomplete(props: Parameters<typeof useMultiAutocompleteController>[0]) {
  const model = useMultiAutocompleteController(props)
  const { renderers } = useDesign()
  const View = renderers?.MultiAutocomplete ?? ClassicMultiAutocomplete
  return <View {...model} />
}
