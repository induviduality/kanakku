import { ClassicDrawerShareRow } from '../../designs/classic/features/splits/ClassicDrawerShareRow'
import { useDesign } from '../../designs/context'
import { useDrawerShareRowController } from './useDrawerShareRowController'

export function DrawerShareRow(props: Parameters<typeof useDrawerShareRowController>[0]) {
  const model = useDrawerShareRowController(props)
  const { renderers } = useDesign()
  const View = renderers?.DrawerShareRow ?? ClassicDrawerShareRow
  return <View {...model} />
}
