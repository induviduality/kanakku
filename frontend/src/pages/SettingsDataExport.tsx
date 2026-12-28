import { ClassicSettingsDataExportPage } from '../designs/classic/pages/ClassicSettingsDataExportPage'
import { useDesign } from '../designs/context'
import { useSettingsDataExportPageController } from '../features/settings/useSettingsDataExportPageController'

export default function SettingsDataExport() {
  const model = useSettingsDataExportPageController()
  const { renderers } = useDesign()
  const View = renderers?.SettingsDataExportPage ?? ClassicSettingsDataExportPage
  return <View {...model} />
}
