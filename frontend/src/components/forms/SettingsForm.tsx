import { useRenderer } from '../../designs/useRenderer'
import { useSettingsFormController } from '../../features/settings/useSettingsFormController'
import { ClassicSettingsForm } from '../../designs/classic/features/settings/ClassicSettingsForm'

export default function SettingsForm(props: Parameters<typeof useSettingsFormController>[0]) {
  const model = useSettingsFormController(props)
  const View = useRenderer('SettingsForm', ClassicSettingsForm)
  return <View {...model} />
}
