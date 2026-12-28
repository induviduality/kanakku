import { ClassicDetailShareRow } from '../../designs/classic/features/splits/ClassicDetailShareRow'
import { useDesign } from '../../designs/context'
import { useDetailShareRowController } from './useDetailShareRowController'

export function DetailShareRow(props: Parameters<typeof useDetailShareRowController>[0]) {
  const model = useDetailShareRowController(props)
  const { renderers } = useDesign()
  const View = renderers?.DetailShareRow ?? ClassicDetailShareRow
  return <View {...model} />
}
