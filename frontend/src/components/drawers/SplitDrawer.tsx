import { ClassicSplitDrawer } from '../../designs/classic/features/splits/ClassicSplitDrawer'
import { useDesign } from '../../designs/context'
import { useSplitDrawerController } from '../../features/splits/useSplitDrawerController'

export function SplitDrawer(props: Parameters<typeof useSplitDrawerController>[0]) {
  const model = useSplitDrawerController(props)
  const { renderers } = useDesign()
  const View = renderers?.SplitDrawer ?? ClassicSplitDrawer
  return <View {...model} />
}
