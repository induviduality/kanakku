import { ClassicEarmarkDrawer } from '../../designs/classic/features/earmarks/ClassicEarmarkDrawer'
import { useDesign } from '../../designs/context'
import { useEarmarkDrawerController } from './useEarmarkDrawerController'

export function EarmarkDrawer(props: Parameters<typeof useEarmarkDrawerController>[0]) {
  const model = useEarmarkDrawerController(props)
  const { renderers } = useDesign()
  const View = renderers?.EarmarkDrawer ?? ClassicEarmarkDrawer
  return <View {...model} />
}
