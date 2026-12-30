import { useSettingsDataExportPageController } from '../features/settings/useSettingsDataExportPageController'
import type { SettingsDataExportPageModel } from '../features/settings/useSettingsDataExportPageController'
import { Button } from '../ui/atoms/Button'
import { SettingsPage } from '../ui/templates/SettingsPage'

export default function SettingsDataExport() {
  const model = useSettingsDataExportPageController()

  return <SettingsDataExportPageContent {...model} />
}

function SettingsDataExportPageContent({
  handleExport,
  triggerPending,
  status,
  downloadUrl,
  job,
}: SettingsDataExportPageModel) {

  return (
    <SettingsPage
      as="div"
      className="settings-data-export-stack"
      heading={
        <div>
          <h1 className="section-heading-compact">Export Data</h1>
          <p className="settings-data-export-text">
            Download all your data as a portable JSON archive (tar.gz).
            UUIDs are preserved so the archive can be imported into another Kanakku instance.
          </p>
        </div>
      }
    >

      <Button variant="unstyled"
        onClick={handleExport}
        disabled={triggerPending || status === 'pending' || status === 'running'}
        className="settings-data-export-start-export"
        aria-label="Start export"
      >
        {triggerPending || status === 'pending' || status === 'running'
          ? 'Exporting…'
          : 'Export My Data'}
      </Button>

      {status === 'done' && downloadUrl && (
        <div className="settings-data-export-stack-bordered-spaced">
          <p className="settings-data-export-text-positive">Export complete!</p>
          <a
            href={downloadUrl}
            download
            className="settings-data-export-download-archive"
            aria-label="Download archive"
          >
            Download Archive
          </a>
        </div>
      )}

      {status === 'failed' && (
        <p className="form-error" role="alert">
          Export failed: {job?.error ?? 'Unknown error'}
        </p>
      )}

      {(status === 'pending' || status === 'running') && (
        <div className="settings-data-export-row" aria-live="polite">
          <span className="settings-data-export-panel" />
          Preparing your archive…
        </div>
      )}
    </SettingsPage>
  )
}
