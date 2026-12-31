import { useTransaction } from '../../api/transactions'

export function useMatchedTransactionController({ txnId }: { txnId: string }) {
  const { data: txn, isLoading } = useTransaction(txnId)
  return { txn, isLoading }
}

export type MatchedTransactionModel = ReturnType<typeof useMatchedTransactionController>
