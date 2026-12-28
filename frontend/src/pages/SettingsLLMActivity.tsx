import { ClassicSettingsLLMActivityPage } from '../designs/classic/pages/ClassicSettingsLLMActivityPage'
import { useDesign } from '../designs/context'
import { useSettingsLLMActivityPageController } from '../features/settings/useSettingsLLMActivityPageController'

export default function SettingsLLMActivity() {
  const model = useSettingsLLMActivityPageController()
  const { renderers } = useDesign()
  const View = renderers?.SettingsLLMActivityPage ?? ClassicSettingsLLMActivityPage
  return <View {...model} />
}
