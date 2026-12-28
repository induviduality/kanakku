import { useSplitDetailPageController } from '../features/splits/useSplitDetailPageController'
import { DetailShareRow } from '../components/splits/DetailShareRow'
import { formatSplitAmount as fmt } from '../features/splits/splitDisplay'
import type { SplitDetailPageModel } from '../features/splits/useSplitDetailPageController'
import { DetailPage } from '../ui/templates/DetailPage'

export default function SplitDetail() {
  const model = useSplitDetailPageController()

  return <SplitDetailPageContent {...model} />
}

function SplitDetailPageContent({
  totalAmount,
  netExpense,
  isLoading,
  isError,
  split,
  payeeMap,
  payeeOptions,
  handleCreatePayee,
  txnMap,
  incomeTransactions,
}: SplitDetailPageModel) {

  if (isLoading) return <div className="split-detail-text">Loading…</div>
  if (isError || !split) return <div className="split-detail-text-danger">Split not found.</div>

  return (
    <DetailPage
      className="collection-page-responsive"
      heading={
        <>
          <h1 className="split-detail-heading">{split.notes ?? 'Split Detail'}</h1>
          <p className="split-detail-text-layout">
            {split.expense_transaction_ids.map((id, i) => (
              <span key={id}>{i > 0 ? ', ' : 'Expense: '}<span className="numeric-text">{id.slice(0, 16)}…</span></span>
            ))}
          </p>
        </>
      }
    >

      <div className="split-detail-panel">
        <div className="split-detail-heading-row">
          <span className="content-title">Total: <span className="numeric-text">₹{fmt(totalAmount)}</span></span>
          <span className="split-detail-text-danger-text-negative-dim">Net expense: <span className="numeric-text">₹{fmt(netExpense)}</span></span>
        </div>
        <table className="split-detail-table">
          <thead className="split-detail-table-header">
            <tr>
              <th className="split-detail-column-heading">Payee</th>
              <th className="split-detail-column-heading-right-small">Amount</th>
              <th className="split-detail-column-heading-center-small">Status</th>
              <th className="split-detail-column-heading">Payments / Actions</th>
            </tr>
          </thead>
          <tbody>
            {split.shares.map(share => (
              <DetailShareRow
                key={share.id}
                share={share}
                splitId={split.id}
                payeeName={share.payee_id ? (payeeMap[share.payee_id] ?? share.payee_id.slice(0, 8)) : 'Your share'}
                payeeOptions={payeeOptions}
                onCreatePayee={handleCreatePayee}
                txnMap={txnMap}
                incomeTransactions={incomeTransactions}
              />
            ))}
          </tbody>
        </table>
      </div>

      {split.notes && (
        <p className="split-detail-text-text-sm-text-fg-muted">Notes: {split.notes}</p>
      )}
    </DetailPage>
  )
}
