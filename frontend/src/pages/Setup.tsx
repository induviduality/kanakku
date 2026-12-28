import { ClassicSetupPage } from '../designs/classic/pages/ClassicSetupPage'
import { useDesign } from '../designs/context'
import { useSetupPageController } from '../features/auth/useSetupPageController'

export default function Setup() {
  const model = useSetupPageController()
  const { renderers } = useDesign()
  const View = renderers?.SetupPage ?? ClassicSetupPage
  return <View {...model} />
}
