import { useImportUploadPageController } from '../features/imports/useImportUploadPageController'
import { Link } from '@tanstack/react-router'
import { PasswordInput } from '../ui/atoms/PasswordInput'
import type { ImportUploadPageModel } from '../features/imports/useImportUploadPageController'
import { Button } from '../ui/atoms/Button'
import { Input } from '../ui/atoms/Input'
import { Select } from '../ui/atoms/Select'
import { FormPage } from '../ui/templates/FormPage'

export default function ImportUpload() {
  const model = useImportUploadPageController()

  return <ImportUploadPageContent {...model} />
}

function ImportUploadPageContent({
  handleSubmit,
  fileRef,
  setDragging,
  handleDrop,
  dragging,
  file,
  setFile,
  accountId,
  setAccountId,
  accounts,
  password,
  setPassword,
  uploadMutationFailed,
  uploadMutationPending,
}: ImportUploadPageModel) {

  return (
    <FormPage
      as="div"
      className="import-upload-content"
      heading={
        <div className="import-upload-content-layout">
          <Link to="/imports" className="import-upload-back-to-imports">
            ← Back to imports
          </Link>
          <h1 className="import-upload-upload-pdf-statement">Upload PDF Statement</h1>
          <p className="faint-caption-spaced">Transactions will be parsed and queued for your review</p>
        </div>
      }
    >

      <form onSubmit={handleSubmit} className="interactive-card import-upload-form">
        {/* Drop zone */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => fileRef.current?.click()}
          onKeyDown={e => e.key === 'Enter' && fileRef.current?.click()}
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`import-upload-row ${dragging ? "import-upload-content-active" : file ? "import-upload-content-active-bordered" : "import-upload-content-inactive"}`}
        >
          <Input variant="unstyled"
            ref={fileRef}
            type="file"
            accept=".pdf,application/pdf"
            className="sr-only"
            onChange={e => setFile(e.target.files?.[0] ?? null)}
          />
          {file ? (
            <>
              <svg className="import-upload-icon" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="import-upload-text">{file.name}</p>
              <p className="faint-caption">{(file.size / 1024).toFixed(0)} KB</p>
            </>
          ) : (
            <>
              <svg className="import-upload-icon-muted" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              <p className="muted-body">Drop PDF here or <span className="import-upload-text-accent">browse</span></p>
              <p className="faint-caption">Supports password-protected PDFs</p>
            </>
          )}
        </div>

        {/* Account */}
        <div>
          <label className="field-caption" htmlFor="account">Account</label>
          <Select
            id="account"
            value={accountId}
            onChange={e => setAccountId(e.target.value)}
          >
            <option value="">Select account (optional)</option>
            {accounts.filter(a => !a.deleted_at).map(a => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </Select>
        </div>

        {/* Password */}
        <div>
          <label className="field-caption" htmlFor="pdf-password">PDF Password</label>
          <PasswordInput
            id="pdf-password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Leave blank if not protected"
            className="field-input"
          />
        </div>

        {uploadMutationFailed && (
          <p className="import-upload-panel" role="alert">
            Upload failed. Please check the file and try again.
          </p>
        )}

        <div className="form-actions-spaced">
          <Link to="/imports" className="secondary-action">Cancel</Link>
          <Button
            type="submit"
            disabled={!file || uploadMutationPending}
            className="import-upload-action"
          >
            {uploadMutationPending ? 'Uploading…' : 'Upload & Parse'}
          </Button>
        </div>
      </form>
    </FormPage>
  )
}
