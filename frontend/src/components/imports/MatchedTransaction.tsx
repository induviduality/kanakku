import { useMatchedTransactionController } from '../../features/imports/useMatchedTransactionController'
import { ImportTransactionComparison } from './ImportTransactionComparison'
import type { MatchedTransactionModel } from '../../features/imports/useMatchedTransactionController'

export function MatchedTransaction(props: Parameters<typeof useMatchedTransactionController>[0]) {
  const model = useMatchedTransactionController(props)

  return <MatchedTransactionContent {...model} />
}

function MatchedTransactionContent({ txn, isLoading }: MatchedTransactionModel) {
  if (isLoading) return <p className="matched-transaction-loading">Loading…</p>
  if (!txn) return <p className="danger-caption">Transaction not found</p>
  return (
    <ImportTransactionComparison description={txn.description} date={txn.transacted_at.slice(0, 10)} amount={txn.amount} type={txn.type} />
  )
}
