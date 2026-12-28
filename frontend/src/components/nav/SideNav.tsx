import { useDesign } from '../../designs/context'
import { ClassicSideNav } from '../../designs/classic/features/navigation/ClassicSideNav'
import { useSideNavController } from '../../features/navigation/useSideNavController'

export default function SideNav() {
  const model = useSideNavController()
  const { renderers } = useDesign()
  const View = renderers?.SideNav ?? ClassicSideNav
  return <View {...model} />
}
