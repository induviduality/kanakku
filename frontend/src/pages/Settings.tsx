import { useSettingsPageController } from '../features/settings/useSettingsPageController'
import { SettingsFormView } from '../components/forms/SettingsForm'
import type { SettingsPageModel } from '../features/settings/useSettingsPageController'
import { SettingsPage } from '../ui/templates/SettingsPage'

export default function Settings() {
  const model = useSettingsPageController()

  return <SettingsPageContent {...model} />
}

function SettingsPageContent({
  form,
  isLoading,
  isError,
  data,
}: SettingsPageModel) {

  if (isLoading) {
    return (
      <main className="settings-content">
        <p className="muted-text">Loading settings…</p>
      </main>
    )
  }

  if (isError || !data) {
    return (
      <main className="settings-content">
        <p role="alert" className="settings-text">Failed to load settings.</p>
      </main>
    )
  }

  return (
    <SettingsPage
      className="settings-content-layout"
      heading={
        <h1 className="settings-settings">Settings</h1>
      }
    >
      <SettingsFormView model={form} />
    </SettingsPage>
  )
}
