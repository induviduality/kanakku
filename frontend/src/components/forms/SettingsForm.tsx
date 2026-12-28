import type { SettingsFormModel } from '../../features/settings/useSettingsFormController'
import { ClassicSettingsForm } from '../../designs/classic/features/settings/ClassicSettingsForm'
import { useDesign } from '../../designs/context'
import { useSettingsFormController } from '../../features/settings/useSettingsFormController'

export default function SettingsForm(props: Parameters<typeof useSettingsFormController>[0]) {
  const model = useSettingsFormController(props)
  return <SettingsFormView model={model} />
}

export function SettingsFormView({ model }: { model: SettingsFormModel }) {
  const { renderers } = useDesign()
  const View = renderers?.SettingsForm ?? ClassicSettingsForm
  return <View {...model} />
}
