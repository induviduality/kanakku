import { DetailShareRow } from '../features/splits/DetailShareRow'
import { formatSplitAmount as fmt } from '../features/splits/splitDisplay'
import { DetailPage } from '../ui/templates/DetailPage'
import { useMemo } from 'react'
import { useParams } from '@tanstack/react-router'
import { useQueries } from '@tanstack/react-query'
import { useGetSplit } from '../api/splits'
import { useTransactions, type Transaction } from '../api/transactions'
import { usePayees, useCreatePayee } from '../api/payees'
import { apiGet } from '../lib/api-client'
import { useToast } from '../lib/toast'




export default function SplitDetail() {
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

  if (isLoading) return <div className="p-8 text-fg-muted">Loading…</div>
  if (isError || !split) return <div className="p-8 text-negative-dim">Split not found.</div>

  const totalAmount = split.shares.reduce((sum, s) => sum + parseFloat(s.amount), 0)
  const netExpense  = split.shares.reduce((sum, s) => {
    return sum + (s.payee_id === null ? parseFloat(s.amount) : 0) + parseFloat(s.forgiven_amount)
  }, 0)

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
