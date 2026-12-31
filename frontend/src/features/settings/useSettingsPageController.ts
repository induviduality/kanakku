import { useSettingsFormController } from './useSettingsFormController'
import { usePatchSettings,useSettings } from '../../api/settings'

export function useSettingsPageController() {
  const { data, isLoading, isError } = useSettings()
  const patch = usePatchSettings()
  async function saveSettings(settings: Parameters<typeof patch.mutateAsync>[0]) {
    await patch.mutateAsync(settings)
  }

  const form = useSettingsFormController({ settings: data, onSave: saveSettings, isSaving: patch.isPending })

  return {
    form,
    isLoading,
    isError,
    data,
  }
}

export type SettingsPageModel = ReturnType<typeof useSettingsPageController>
