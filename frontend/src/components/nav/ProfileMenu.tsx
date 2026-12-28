import { ClassicProfileMenu } from '../../designs/classic/features/navigation/ClassicProfileMenu'
import { useDesign } from '../../designs/context'
import { useProfileMenuController } from '../../features/navigation/useProfileMenuController'

export default function ProfileMenu() {
  const model = useProfileMenuController()
  const { renderers } = useDesign()
  const View = renderers?.ProfileMenu ?? ClassicProfileMenu
  return <View {...model} />
}
