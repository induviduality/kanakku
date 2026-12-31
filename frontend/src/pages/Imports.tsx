import { ImportBatchCard } from '../components/imports/ImportBatchCard'
import { useImportsPageController } from '../features/imports/useImportsPageController'
import { Link } from '@tanstack/react-router'
import { EmptyState } from '../ui/molecules/EmptyState'
import type { ImportsPageModel } from '../features/imports/useImportsPageController'
import { CollectionPage } from '../ui/templates/CollectionPage'

export default function Imports() {
  const model = useImportsPageController()

  return <ImportsPageContent {...model} />
}

function ImportsPageContent({
  isLoading,
  batches,
}: ImportsPageModel) {

  if (isLoading) {
    return (
      <div className="imports-stack">
        {[0, 1, 2].map(i => <div key={i} className="imports-loading" />)}
      </div>
    )
  }

  return (
    <CollectionPage
      as="div"
      className="collection-page-responsive"
      header={
        <div className="collection-header">
          <div>
            <h1 className="imports-bulk-import">Bulk Import</h1>
            <p className="faint-caption-spaced">Upload PDF bank statements — parsed automatically</p>
          </div>
          <Link to="/imports/upload" className="primary-action">
            Upload PDF
          </Link>
        </div>
      }
    >

      {!batches || batches.length === 0 ? (
        <EmptyState
          title="No imports yet"
          description="Upload a PDF bank statement to parse transactions automatically."
        />
      ) : (
        <ul className="content-stack">
          {batches.map((batch) => (
            <li key={batch.id}>
              <ImportBatchCard batch={batch} />
            </li>
          ))}
        </ul>
      )}
    </CollectionPage>
  )
}
