import { usePatchSettings,useSettings } from '../../api/settings'

export function useSettingsPageController() {
  const { data, isLoading, isError } = useSettings()
  const patch = usePatchSettings()
  async function saveSettings(settings: Parameters<typeof patch.mutateAsync>[0]) {
    await patch.mutateAsync(settings)
  }

  return {
    saveSettings,
    isLoading,
    isError,
    data,
    patchPending: patch.isPending,
  }
}

export type SettingsPageModel = ReturnType<typeof useSettingsPageController>
