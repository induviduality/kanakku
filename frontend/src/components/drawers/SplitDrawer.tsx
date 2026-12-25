import { DrawerShareRow } from '../../features/splits/DrawerShareRow'
import { formatSplitAmount as fmt } from '../../features/splits/splitDisplay'
import { Button } from '../../ui/atoms/Button'
import { useEffect, useState, useMemo } from 'react'
import { useQueries } from '@tanstack/react-query'
import { ChevronRight, Trash2, Edit } from 'lucide-react'
import { Drawer, DrawerSection } from '../Drawer'
import {
  useGetSplit,
  useDeleteSplit,
  type SplitShare,
} from '../../api/splits'
import { type Transaction } from '../../api/transactions'
import { apiGet } from '../../lib/api-client'
import { usePayees, useCreatePayee } from '../../api/payees'
import ConfirmDialog from '../ConfirmDialog'
import { SplitForm } from '../SplitForm'
import { TransactionDrawer } from './TransactionDrawer'
import { useToast } from '../../lib/toast'




// ── SplitDrawer ───────────────────────────────────────────────────────────────

interface Props {
  splitId: string | null
  onClose: () => void
}

export function SplitDrawer({ splitId, onClose }: Props) {
  const [deleteOpen, setDeleteOpen]       = useState(false)
  const [detailsOpen, setDetailsOpen]     = useState(false)
  const [expandedShareId, setExpandedShareId] = useState<string | null>(null)
  const [isEditing, setIsEditing]         = useState(false)
  const [viewTxn, setViewTxn]             = useState<Transaction | null>(null)

  const { data: split, isLoading } = useGetSplit(splitId)
  const { data: payeesRaw = [] }   = usePayees()
  const deleteSplit                = useDeleteSplit()
  const createPayeeMutation        = useCreatePayee()
  const { toast } = useToast()

  // Reset drawer state when splitId changes
  useEffect(() => {
    setDeleteOpen(false)
    setDetailsOpen(false)
    setExpandedShareId(null)
    setIsEditing(false)
  }, [splitId])

  const payeeMap = useMemo(() => {
    const m: Record<string, string> = {}
    for (const p of payeesRaw) m[p.id] = p.name
    return m
  }, [payeesRaw])

  const payeeOptions = useMemo(() => 
    payeesRaw.map(p => ({ id: p.id, label: p.name }))
  , [payeesRaw])

  // Collect settlement transaction IDs from the loaded split
  const settlementTxnIds = useMemo(() => {
    if (!split) return []
    return [...new Set(split.shares.flatMap(s => s.settlements.map(st => st.transaction_id)))]
  }, [split])

  // Fetch each settlement transaction individually so we always get the description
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

  const ownShare = split?.shares.find(s => s.payee_id === null)
  const payeeShares = split?.shares.filter(s => s.payee_id !== null) || []
  const netExpense = (
    parseFloat(ownShare?.amount ?? '0') +
    payeeShares.reduce((sum, s) => sum + parseFloat(s.forgiven_amount), 0)
  )

  const totalAmount = split?.shares.reduce((sum, s) => sum + parseFloat(s.amount), 0) ?? 0

  function sharePayeeName(share: SplitShare): string {
    if (share.payee_id === null) return 'Your share'
    return payeeMap[share.payee_id] ?? share.payee_id.slice(0, 8)
  }

  function toggleShare(shareId: string) {
    setExpandedShareId(prev => prev === shareId ? null : shareId)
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

  return (
    <Drawer
      open={!!splitId}
      onClose={onClose}
      title={isEditing ? 'Edit Split' : (split?.notes ?? 'Split expense')}
      headerAction={
        <div className="flex items-center gap-1">
          {split && !isEditing && (
            <Button variant="unstyled"
              onClick={() => setIsEditing(true)}
              className="rounded p-1.5 text-fg-muted transition-colors hover:bg-surface-2 hover:text-accent"
              title="Edit split"
            >
              <Edit className="h-4 w-4" />
            </Button>
          )}
          <Button variant="unstyled"
            onClick={() => setDeleteOpen(true)}
            className="rounded p-1.5 text-fg-muted transition-colors hover:bg-surface-2 hover:text-negative-dim"
            title="Delete split"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      }
    >
      {isLoading ? (
        <div className="space-y-3 p-5">
          {[0, 1, 2].map(i => (
            <div key={i} className="h-14 animate-pulse rounded-lg bg-surface-2" />
          ))}
        </div>
      ) : split ? (
        isEditing ? (
          <SplitForm
            initialSplit={split}
            onClose={() => setIsEditing(false)}
            onSuccess={() => setIsEditing(false)}
          />
        ) : (
          <div className="space-y-6 p-5">
            {/* Summary panel */}
            <div className="kk-panel space-y-2">
              <div className="flex justify-between">
                <span className="text-xs text-fg-muted">Total expense</span>
                <span className="text-sm font-semibold text-fg kk-mono">₹{fmt(totalAmount)}</span>
              </div>
              <hr className="kk-divider" />
              <div className="flex justify-between">
                <span className="text-xs text-fg-muted">Your net expense</span>
                <span className="text-sm font-semibold text-negative-dim kk-mono">₹{fmt(netExpense)}</span>
              </div>
            </div>

            {/* Shares */}
            <DrawerSection label="Shares">
              <div className="kk-panel">
                {split.shares.map(share => (
                  <DrawerShareRow
                    key={share.id}
                    share={share}
                    splitId={split.id}
                    payeeName={sharePayeeName(share)}
                    payeeOptions={payeeOptions}
                    onCreatePayee={handleCreatePayee}
                    txnMap={txnMap}
                    onViewTxn={setViewTxn}
                    isExpanded={expandedShareId === share.id}
                    onToggle={() => toggleShare(share.id)}
                  />
                ))}
              </div>
            </DrawerSection>

            {/* Notes (only if present — it doubles as the drawer title too) */}
            {split.notes && (
              <DrawerSection label="Notes">
                <p className="text-sm text-fg-dim">{split.notes}</p>
              </DrawerSection>
            )}

            {/* Metadata accordion */}
            <div className="border-t border-border pt-3">
              <Button variant="unstyled"
                onClick={() => setDetailsOpen(v => !v)}
                className="flex w-full items-center justify-between text-xs text-fg-muted hover:text-fg transition-colors"
              >
                <span>Details</span>
                <ChevronRight className={`w-3.5 h-3.5 transition-transform ${detailsOpen ? 'rotate-90' : ''}`} />
              </Button>
              {detailsOpen && (
                <div className="mt-2 space-y-1">
                  {split.expense_transaction_ids.map(id => (
                    <p key={id} className="text-xs text-fg-muted kk-mono">Expense: {id.slice(0, 16)}…</p>
                  ))}
                  <p className="text-xs text-fg-muted kk-mono">ID: {split.id.slice(0, 16)}…</p>
                  <p className="text-xs text-fg-muted">
                    Created {new Date(split.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </p>
                </div>
              )}
            </div>
          </div>
        )
      ) : (
        <p className="p-5 text-sm text-negative-dim">Split not found.</p>
      )}

      <ConfirmDialog
        open={deleteOpen}
        title="Delete split"
        description="Remove this split? The linked transactions will not be deleted — only the split linkage is removed."
        confirmLabel="Delete"
        isDestructive
        onConfirm={() => {
          if (!splitId) return
          deleteSplit.mutate(splitId, {
            onSuccess: () => { setDeleteOpen(false); onClose(); toast('Split deleted.') },
            onError: () => toast('Failed to delete split. Please try again.', 'error'),
          })
        }}
        onCancel={() => setDeleteOpen(false)}
      />

      <TransactionDrawer
        transaction={viewTxn}
        onClose={() => setViewTxn(null)}
      />
    </Drawer>
  )
}
