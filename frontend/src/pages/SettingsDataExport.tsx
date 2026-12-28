import { useRenderer } from '../designs/useRenderer'
import { useSettingsDataExportPageController } from '../features/settings/useSettingsDataExportPageController'
import { ClassicSettingsDataExportPage } from '../designs/classic/pages/ClassicSettingsDataExportPage'

export default function SettingsDataExport() {
  const model = useSettingsDataExportPageController()
  const View = useRenderer('SettingsDataExportPage', ClassicSettingsDataExportPage)
  return <View {...model} />
}
