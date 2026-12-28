import { ClassicSettingsPage } from '../designs/classic/pages/ClassicSettingsPage'
import { useDesign } from '../designs/context'
import { useSettingsPageController } from '../features/settings/useSettingsPageController'

export default function Settings() {
  const model = useSettingsPageController()
  const { renderers } = useDesign()
  const View = renderers?.SettingsPage ?? ClassicSettingsPage
  return <View {...model} />
}
