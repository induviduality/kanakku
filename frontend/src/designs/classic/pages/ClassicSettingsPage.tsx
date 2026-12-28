import SettingsForm from '../../../components/forms/SettingsForm'
import type { SettingsPageModel } from '../../../features/settings/useSettingsPageController'
import { SettingsPage } from '../../../ui/templates/SettingsPage'

export function ClassicSettingsPage({
  saveSettings,
  isLoading,
  isError,
  data,
  patchPending,
}: SettingsPageModel) {

  if (isLoading) {
    return (
      <main className="p-8">
        <p className="text-gray-500">Loading settings…</p>
      </main>
    )
  }

  if (isError || !data) {
    return (
      <main className="p-8">
        <p role="alert" className="text-red-600">Failed to load settings.</p>
      </main>
    )
  }

  return (
    <SettingsPage
      className="p-8 max-w-2xl mx-auto"
      heading={
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Settings</h1>
      }
    >
      <SettingsForm
        settings={data}
        onSave={saveSettings}
        isSaving={patchPending}
      />
    </SettingsPage>
  )
}
