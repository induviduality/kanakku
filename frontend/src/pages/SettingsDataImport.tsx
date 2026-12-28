import { ClassicSettingsDataImportPage } from '../designs/classic/pages/ClassicSettingsDataImportPage'
import { useDesign } from '../designs/context'
import { useSettingsDataImportPageController } from '../features/settings/useSettingsDataImportPageController'

export default function SettingsDataImport() {
  const model = useSettingsDataImportPageController()
  const { renderers } = useDesign()
  const View = renderers?.SettingsDataImportPage ?? ClassicSettingsDataImportPage
  return <View {...model} />
}
