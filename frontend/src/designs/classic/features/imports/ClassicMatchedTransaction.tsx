import { ImportTransactionComparison } from '../../../../features/imports/ImportTransactionComparison'
import type { MatchedTransactionModel } from '../../../../features/imports/useMatchedTransactionController'

export function ClassicMatchedTransaction({ txn, isLoading }: MatchedTransactionModel) {
  if (isLoading) return <p className="text-xs text-fg-faint animate-pulse">Loading…</p>
  if (!txn) return <p className="text-xs text-negative-dim">Transaction not found</p>
  return (
    <ImportTransactionComparison description={txn.description} date={txn.transacted_at.slice(0, 10)} amount={txn.amount} type={txn.type} />
  )
}
