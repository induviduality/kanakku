import { ClassicTopNav } from '../../designs/classic/features/navigation/ClassicTopNav'
import { useDesign } from '../../designs/context'
import { useTopNavController } from '../../features/navigation/useTopNavController'

export default function TopNav() {
  const model = useTopNavController()
  const { renderers } = useDesign()
  const View = renderers?.TopNav ?? ClassicTopNav
  return <View {...model} />
}
