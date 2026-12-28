import { ReviewDialog } from '../../ui/components/overlays/ReviewDialog'
import { useState } from 'react'
import { Button } from '../../ui/atoms/Button'
import type { PotentialDuplicateGroup, DuplicateTxnSummary } from '../../api/disputes'
import { useDeleteTransaction } from '../../api/transactions'
import { useToast } from '../../lib/toast'
import ConfirmDialog from '../../components/ConfirmDialog'
import InfoDialog from '../../components/InfoDialog'
import { getErrorDetail } from '../../lib/api-client'

const TYPE_CHIP: Record<string, string> = {
  income:          'kk-chip-positive',
  expense:         'kk-chip-negative',
  transfer:        'kk-chip-accent',
  opening_balance: 'kk-chip-neutral',
}

export function DisputeResolveModal({
  group,
  onClose,
  onKeptOne,
}: {
  group: PotentialDuplicateGroup
  onClose: () => void
  onKeptOne: () => void
}) {
  const deleteTxn = useDeleteTransaction()
  const { toast } = useToast()
  const [busy, setBusy] = useState(false)
  const [confirmKeepId, setConfirmKeepId] = useState<string | null>(null)
  const [blockedMessage, setBlockedMessage] = useState<string | null>(null)

  async function handleKeep(keepId: string) {
    setBusy(true)
    const toDelete = group.transactions.filter((t) => t.id !== keepId)
    try {
      for (const txn of toDelete) {
        await deleteTxn.mutateAsync(txn.id)
      }
      toast('Duplicate moved to bin.')
      onKeptOne()
    } catch (err) {
      if (err instanceof Response && err.status === 409) {
        setBlockedMessage(await getErrorDetail(err, 'This transaction cannot be deleted.'))
      } else {
        toast('Failed to delete transaction. Please try again.', 'error')
      }
      setBusy(false)
    }
  }

  return (
    <ReviewDialog
      title="Resolve potential duplicate"
      description="Click the transaction you want to keep. The others will be soft-deleted."
      onClose={onClose}
      dismissible={!busy}
      bodyClassName="px-5 py-4 space-y-2"
      footerClassName="px-5 py-3 border-t border-border/50 flex items-center justify-between"
      footer={<>
          <Button variant="unstyled"
            onClick={onClose}
            disabled={busy}
            className="text-xs text-fg-faint hover:text-fg transition-colors disabled:opacity-50"
          >
            Keep both (not a duplicate)
          </Button>
          <Button variant="ghost" onClick={onClose} disabled={busy} className="text-sm">
            Cancel
          </Button>
        </>}
      dialogs={<><ConfirmDialog
        open={!!confirmKeepId}
        title="Keep this transaction"
        description={`The other ${group.transactions.length - 1} transaction${group.transactions.length - 1 === 1 ? '' : 's'} in this group will be soft-deleted. This can be undone within 30 days.`}
        confirmLabel="Keep & delete others"
        isDestructive
        onConfirm={() => {
          if (confirmKeepId) handleKeep(confirmKeepId)
          setConfirmKeepId(null)
        }}
        onCancel={() => setConfirmKeepId(null)}
      />
<InfoDialog
        open={!!blockedMessage}
        title="Can't delete transaction"
        description={blockedMessage ?? ''}
        onClose={() => setBlockedMessage(null)}
      /></>}
    >
          {group.transactions.map((txn) => (
            <TxnKeepCard key={txn.id} txn={txn} busy={busy} onKeep={() => setConfirmKeepId(txn.id)} />
          ))}

    </ReviewDialog>
  )
}

function TxnKeepCard({ txn, busy, onKeep }: { txn: DuplicateTxnSummary; busy: boolean; onKeep: () => void }) {
  return (
    <Button variant="unstyled"
      onClick={onKeep}
      disabled={busy}
      className="w-full text-left rounded-lg border border-border/50 px-4 py-3 text-sm hover:bg-surface-2 hover:border-accent/40 transition-colors disabled:opacity-50 group"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="font-medium text-fg truncate">{txn.description || '—'}</p>
          <p className="text-xs text-fg-muted mt-0.5">
            {txn.account_name ?? '—'}
            {txn.payee_name && <> · {txn.payee_name}</>}
          </p>
        </div>
        <div className="text-right shrink-0">
          <p className="text-xs text-fg-faint kk-mono">
            {new Date(txn.transacted_at).toLocaleDateString('en-IN', {
              day: '2-digit', month: 'short', year: 'numeric',
            })}
          </p>
          <span className={`kk-chip ${TYPE_CHIP[txn.type] ?? 'kk-chip-neutral'} mt-1`}>
            {txn.type}
          </span>
        </div>
      </div>
      <p className="text-[10px] text-accent mt-2 opacity-0 group-hover:opacity-100 transition-opacity font-medium">
        Keep this one →
      </p>
    </Button>
  )
}

export function GroupCard({ group, onResolve }: { group: PotentialDuplicateGroup; onResolve: () => void }) {
  return (
    <div className="kk-card">
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="text-xs text-fg-faint kk-mono mb-0.5">{group.date}</p>
          <p className="text-xl font-semibold text-fg kk-mono">
            ₹{Number(group.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </p>
        </div>
        <Button variant="unstyled"
          onClick={onResolve}
          className="text-xs font-medium text-warning-dim border border-warning/30 bg-warning/5 hover:bg-warning/10 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap"
        >
          Resolve
        </Button>
      </div>
      <div className="space-y-1.5">
        {group.transactions.map((txn) => (
          <div key={txn.id} className="rounded-lg border border-border/50 bg-surface-2 px-3 py-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <p className="font-medium text-fg truncate">{txn.description || '—'}</p>
              <span className={`kk-chip ${TYPE_CHIP[txn.type] ?? 'kk-chip-neutral'} shrink-0`}>
                {txn.type}
              </span>
            </div>
            <p className="text-fg-muted mt-0.5">
              {txn.account_name ?? '—'}
              {txn.payee_name && <> · {txn.payee_name}</>}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
