import { useRenderer } from '../designs/useRenderer'
import { useSetupPageController } from '../features/auth/useSetupPageController'
import { ClassicSetupPage } from '../designs/classic/pages/ClassicSetupPage'

export default function Setup() {
  const model = useSetupPageController()
  const View = useRenderer('SetupPage', ClassicSetupPage)
  return <View {...model} />
}
