import { useRenderer } from '../designs/useRenderer'
import { useSettingsLLMActivityPageController } from '../features/settings/useSettingsLLMActivityPageController'
import { ClassicSettingsLLMActivityPage } from '../designs/classic/pages/ClassicSettingsLLMActivityPage'

export default function SettingsLLMActivity() {
  const model = useSettingsLLMActivityPageController()
  const View = useRenderer('SettingsLLMActivityPage', ClassicSettingsLLMActivityPage)
  return <View {...model} />
}
