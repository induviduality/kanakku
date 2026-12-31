import { useSettingsDataImportPageController } from '../features/settings/useSettingsDataImportPageController'
import type { SettingsDataImportPageModel } from '../features/settings/useSettingsDataImportPageController'
import { Button } from '../ui/atoms/Button'
import { Input } from '../ui/atoms/Input'
import { SettingsPage } from '../ui/templates/SettingsPage'

export default function SettingsDataImport() {
  const model = useSettingsDataImportPageController()

  return <SettingsDataImportPageContent {...model} />
}

function SettingsDataImportPageContent({
  fileRef,
  setSelectedFile,
  selectedFile,
  handleImport,
  importMutationError,
  importMutationPending,
  result,
}: SettingsDataImportPageModel) {

  return (
    <SettingsPage
      as="div"
      className="settings-data-import-stack"
      heading={
        <div>
          <h1 className="section-heading-compact">Import Data</h1>
          <p className="settings-data-import-text">
            Restore data from a Kanakku JSON archive (tar.gz).
          </p>
        </div>
      }
    >

      <div className="settings-data-import-panel" role="alert">
        <p className="settings-data-import-text-strong">Warning — destructive operation</p>
        <ul className="settings-data-import-list">
          <li>Import is only allowed for accounts with <strong>no existing transactions</strong>.</li>
          <li>All data in the archive will be loaded atomically — the operation cannot be undone.</li>
          <li>UUID conflicts will be rejected.</li>
        </ul>
      </div>

      <div className="content-stack">
        <label className="field-label-standard">
          Select archive file (.tar.gz)
        </label>
        <Input variant="unstyled"
          ref={fileRef}
          type="file"
          accept=".tar.gz,.gz"
          aria-label="Select archive file"
          onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
          className="settings-data-import-select-archive-file"
        />

        {selectedFile && (
          <p className="settings-data-import-caption">Selected: {selectedFile.name}</p>
        )}

        <Button variant="unstyled"
          onClick={handleImport}
          disabled={!selectedFile || importMutationPending}
          className="settings-data-import-start-import"
          aria-label="Start import"
        >
          {importMutationPending ? 'Importing…' : 'Import Archive'}
        </Button>
      </div>

      {importMutationError && (
        <p className="form-error" role="alert">
          {importMutationError.message}
        </p>
      )}

      {result && (
        <div className="settings-data-import-stack-bordered-spaced">
          <p className="settings-data-import-text-positive">
            Import complete — {result.total_records} records loaded.
          </p>
          <details className="settings-data-import-caption-positive-small">
            <summary className="settings-data-import-content">View by table</summary>
            <ul className="settings-data-import-list-layout">
              {Object.entries(result.imported_tables)
                .filter(([, n]) => n > 0)
                .map(([table, n]) => (
                  <li key={table}>{table}: {n}</li>
                ))}
            </ul>
          </details>
        </div>
      )}
    </SettingsPage>
  )
}
