import { ClassicAutocomplete } from '../../../designs/classic/components/ClassicAutocomplete'
import { useDesign } from '../../../designs/context'
import { useAutocompleteController } from './useAutocompleteController'

export default function Autocomplete(props: Parameters<typeof useAutocompleteController>[0]) {
  const model = useAutocompleteController(props)
  const { renderers } = useDesign()
  const View = renderers?.Autocomplete ?? ClassicAutocomplete
  return <View {...model} />
}

export type { AutocompleteOption } from './useAutocompleteController'
