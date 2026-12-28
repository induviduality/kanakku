import { DetailShareRow } from '../../../features/splits/DetailShareRow'
import { formatSplitAmount as fmt } from '../../../features/splits/splitDisplay'
import type { SplitDetailPageModel } from '../../../features/splits/useSplitDetailPageController'
import { DetailPage } from '../../../ui/templates/DetailPage'

export function ClassicSplitDetailPage({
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

  if (isLoading) return <div className="p-8 text-fg-muted">Loading…</div>
  if (isError || !split) return <div className="p-8 text-negative-dim">Split not found.</div>

  return (
    <DetailPage
      className="p-4 md:p-6 max-w-3xl mx-auto"
      heading={
        <>
          <h1 className="text-2xl font-bold text-fg mb-1">{split.notes ?? 'Split Detail'}</h1>
          <p className="text-sm text-fg-muted mb-6">
            {split.expense_transaction_ids.map((id, i) => (
              <span key={id}>{i > 0 ? ', ' : 'Expense: '}<span className="kk-mono">{id.slice(0, 16)}…</span></span>
            ))}
          </p>
        </>
      }
    >

      <div className="rounded-lg border border-border overflow-hidden mb-6">
        <div className="bg-surface-2 px-4 py-3 flex justify-between text-sm border-b border-border">
          <span className="font-medium text-fg">Total: <span className="kk-mono">₹{fmt(totalAmount)}</span></span>
          <span className="text-negative-dim font-medium">Net expense: <span className="kk-mono">₹{fmt(netExpense)}</span></span>
        </div>
        <table className="w-full">
          <thead className="bg-surface-2 border-b border-border">
            <tr>
              <th className="py-2 px-4 text-left text-xs font-medium text-fg-muted uppercase tracking-wide">Payee</th>
              <th className="py-2 px-4 text-right text-xs font-medium text-fg-muted uppercase tracking-wide">Amount</th>
              <th className="py-2 px-4 text-center text-xs font-medium text-fg-muted uppercase tracking-wide">Status</th>
              <th className="py-2 px-4 text-left text-xs font-medium text-fg-muted uppercase tracking-wide">Payments / Actions</th>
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
        <p className="text-sm text-fg-muted italic">Notes: {split.notes}</p>
      )}
    </DetailPage>
  )
}
