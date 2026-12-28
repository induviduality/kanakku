import { useRenderer } from '../designs/useRenderer'
import { useSettingsPageController } from '../features/settings/useSettingsPageController'
import { ClassicSettingsPage } from '../designs/classic/pages/ClassicSettingsPage'

export default function Settings() {
  const model = useSettingsPageController()
  const View = useRenderer('SettingsPage', ClassicSettingsPage)
  return <View {...model} />
}
