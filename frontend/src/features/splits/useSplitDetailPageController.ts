import { useQueries } from '@tanstack/react-query'
import { useParams } from '@tanstack/react-router'
import { useMemo } from 'react'
import { useCreatePayee,usePayees } from '../../api/payees'
import { useGetSplit } from '../../api/splits'
import { useTransactions,type Transaction } from '../../api/transactions'
import { apiGet } from '../../lib/api-client'
import { useToast } from '../../lib/toast'

export function useSplitDetailPageController() {
  const { splitId } = useParams({ strict: false }) as { splitId: string }
  const { data: split, isLoading, isError } = useGetSplit(splitId)
  const { data: payeesRaw = [] } = usePayees()
  const { data: txnData } = useTransactions({ type: 'income' })
  const createPayeeMutation = useCreatePayee()
  const { toast } = useToast()

  // Collect settlement transaction IDs so we can fetch each individually
  const settlementTxnIds = useMemo(() => {
    if (!split) return []
    return [...new Set(split.shares.flatMap(s => s.settlements.map(st => st.transaction_id)))]
  }, [split])

  // Fetch each settlement transaction by ID so labels work regardless of page/date
  const settlementTxnQueries = useQueries({
    queries: settlementTxnIds.map(id => ({
      queryKey: ['transaction', id] as const,
      queryFn: () => apiGet<Transaction>(`/transactions/${id}`),
      staleTime: 5 * 60 * 1000,
    })),
  })

  const txnMap = useMemo(() => {
    const m: Record<string, Transaction> = {}
    for (const q of settlementTxnQueries) {
      if (q.data) m[q.data.id] = q.data
    }
    return m
  }, [settlementTxnQueries])

  const payeeMap: Record<string, string> = {}
  for (const p of payeesRaw) payeeMap[p.id] = p.name
  const payeeOptions = payeesRaw.map(p => ({ id: p.id, label: p.name }))

  const incomeTransactions: Array<{ id: string; description: string | null; amount: string }> = []
  for (const t of txnData?.items ?? []) {
    incomeTransactions.push({ id: t.id, description: t.description, amount: t.amount })
  }

  async function handleCreatePayee(name: string) {
    try {
      const p = await createPayeeMutation.mutateAsync({ name, type: 'merchant' })
      toast('Payee created.')
      return { id: p.id, label: p.name }
    } catch (err) {
      toast('Failed to create payee. Please try again.', 'error')
      throw err
    }
  }
  const totalAmount = (split?.shares ?? []).reduce((sum, s) => sum + parseFloat(s.amount), 0)
  const netExpense  = (split?.shares ?? []).reduce((sum, s) => {
    return sum + (s.payee_id === null ? parseFloat(s.amount) : 0) + parseFloat(s.forgiven_amount)
  }, 0)

  return {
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
  }
}

export type SplitDetailPageModel = ReturnType<typeof useSplitDetailPageController>
