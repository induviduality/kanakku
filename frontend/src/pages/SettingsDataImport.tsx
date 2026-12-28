import { useRenderer } from '../designs/useRenderer'
import { useSettingsDataImportPageController } from '../features/settings/useSettingsDataImportPageController'
import { ClassicSettingsDataImportPage } from '../designs/classic/pages/ClassicSettingsDataImportPage'

export default function SettingsDataImport() {
  const model = useSettingsDataImportPageController()
  const View = useRenderer('SettingsDataImportPage', ClassicSettingsDataImportPage)
  return <View {...model} />
}
