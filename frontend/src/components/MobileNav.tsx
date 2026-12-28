import { ClassicMobileNav } from '../designs/classic/features/navigation/ClassicMobileNav'
import { useDesign } from '../designs/context'
import { useMobileNavController } from '../features/navigation/useMobileNavController'

export default function MobileNav() {
  const model = useMobileNavController()
  const { renderers } = useDesign()
  const View = renderers?.MobileNav ?? ClassicMobileNav
  return <View {...model} />
}
