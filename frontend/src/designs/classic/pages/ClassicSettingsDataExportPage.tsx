import type { SettingsDataExportPageModel } from '../../../features/settings/useSettingsDataExportPageController'
import { Button } from '../../../ui/atoms/Button'
import { SettingsPage } from '../../../ui/templates/SettingsPage'

export function ClassicSettingsDataExportPage({
  handleExport,
  triggerPending,
  status,
  downloadUrl,
  job,
}: SettingsDataExportPageModel) {

  return (
    <SettingsPage
      as="div"
      className="p-4 md:p-6 max-w-xl space-y-6"
      heading={
        <div>
          <h1 className="text-xl font-bold text-gray-900">Export Data</h1>
          <p className="text-sm text-gray-500 mt-1">
            Download all your data as a portable JSON archive (tar.gz).
            UUIDs are preserved so the archive can be imported into another Kanakku instance.
          </p>
        </div>
      }
    >

      <Button variant="unstyled"
        onClick={handleExport}
        disabled={triggerPending || status === 'pending' || status === 'running'}
        className="px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 disabled:opacity-50"
        aria-label="Start export"
      >
        {triggerPending || status === 'pending' || status === 'running'
          ? 'Exporting…'
          : 'Export My Data'}
      </Button>

      {status === 'done' && downloadUrl && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 space-y-2">
          <p className="text-sm font-medium text-green-800">Export complete!</p>
          <a
            href={downloadUrl}
            download
            className="inline-block px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700"
            aria-label="Download archive"
          >
            Download Archive
          </a>
        </div>
      )}

      {status === 'failed' && (
        <p className="text-sm text-red-600" role="alert">
          Export failed: {job?.error ?? 'Unknown error'}
        </p>
      )}

      {(status === 'pending' || status === 'running') && (
        <div className="flex items-center gap-2 text-sm text-gray-500" aria-live="polite">
          <span className="inline-block w-4 h-4 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
          Preparing your archive…
        </div>
      )}
    </SettingsPage>
  )
}
