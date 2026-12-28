import { ReviewDialog } from '../../ui/components/overlays/ReviewDialog'
import { ImportTransactionComparison } from './ImportTransactionComparison'
import { useState } from 'react'
import { usePatchRecord, useConfirmRecords, useReplaceExisting, type RawImportRecord } from '../../api/imports'
import { useTransaction } from '../../api/transactions'
import { Button } from '../../ui/atoms/Button'
import { useToast } from '../../lib/toast'
import ConfirmDialog from '../../components/ConfirmDialog'
import { parsedField, getDuplicateIds } from './importFields'

function MatchedTransaction({ txnId }: { txnId: string }) {
  const { data: txn, isLoading } = useTransaction(txnId)
  if (isLoading) return <p className="text-xs text-fg-faint animate-pulse">Loading…</p>
  if (!txn) return <p className="text-xs text-negative-dim">Transaction not found</p>
  return (
    <ImportTransactionComparison description={txn.description} date={txn.transacted_at.slice(0, 10)} amount={txn.amount} type={txn.type} />
  )
}

export function DuplicateResolveModal({
  record,
  batchId,
  accountId,
  onClose,
}: {
  record: RawImportRecord
  batchId: string
  accountId: string | null
  onClose: () => void
}) {
  const patchMutation = usePatchRecord(batchId)
  const confirmMutation = useConfirmRecords(batchId)
  const replaceMutation = useReplaceExisting(batchId)
  const duplicateIds = getDuplicateIds(record)
  const { toast } = useToast()
  const [replaceConfirmOpen, setReplaceConfirmOpen] = useState(false)

  function handleKeepExisting() {
    patchMutation.mutate(
      { recordId: record.id, patch: { status: 'rejected' } },
      {
        onSuccess: () => { toast('Import record rejected.'); onClose() },
        onError: () => toast('Failed to reject record. Please try again.', 'error'),
      },
    )
  }

  function handleImportSeparate() {
    confirmMutation.mutate(
      { record_ids: [record.id], force: true },
      {
        onSuccess: () => { toast('Transaction imported.'); onClose() },
        onError: () => toast('Failed to confirm transaction. Please try again.', 'error'),
      },
    )
  }

  function handleReplace() {
    replaceMutation.mutate(
      { recordId: record.id, body: { transaction_ids: duplicateIds } },
      {
        onSuccess: () => { setReplaceConfirmOpen(false); toast('Transaction replaced.'); onClose() },
        onError: () => toast('Failed to replace transaction. Please try again.', 'error'),
      },
    )
  }

  const isBusy = patchMutation.isPending || confirmMutation.isPending || replaceMutation.isPending
  const noAccount = !accountId

  return (
    <ReviewDialog
      title="Resolve duplicate"
      description="This imported transaction may already exist in your records."
      onClose={onClose}
      bodyClassName="px-5 py-4 space-y-4"
      footerClassName="px-5 py-3 border-t border-border/50 flex justify-end"
      footer={<>
          <Button variant="ghost" onClick={onClose} className="text-sm">Cancel</Button>
        </>}
      dialogs={<><ConfirmDialog
        open={replaceConfirmOpen}
        title="Replace existing transaction"
        description={`This will soft-delete the matched ${duplicateIds.length === 1 ? 'transaction' : 'transactions'} and import this one in its place. This can be undone within 30 days.`}
        confirmLabel="Replace"
        isDestructive
        onConfirm={handleReplace}
        onCancel={() => setReplaceConfirmOpen(false)}
      /></>}
    >
          {/* Import record */}
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-fg-faint mb-1.5">
              Imported transaction
            </p>
            <ImportTransactionComparison imported description={parsedField(record, 'description')} date={parsedField(record, 'date')} amount={parsedField(record, 'amount')} type={parsedField(record, 'type') || 'expense'} />
          </div>

          {/* Matched existing transactions */}
          {duplicateIds.length > 0 && (
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-fg-faint mb-1.5">
                Matching existing {duplicateIds.length === 1 ? 'transaction' : 'transactions'}
              </p>
              <div className="space-y-1.5">
                {duplicateIds.map(id => <MatchedTransaction key={id} txnId={id} />)}
              </div>
            </div>
          )}

          {/* Actions */}
          {noAccount && (
            <p className="text-xs text-warning-dim bg-warning/5 border border-warning/20 rounded-lg px-3 py-2">
              Select an account on the batch before importing.
            </p>
          )}
          <div className="space-y-2 pt-1">
            <Button variant="unstyled"
              onClick={handleKeepExisting}
              disabled={isBusy}
              className="w-full text-left rounded-lg border border-border/50 px-4 py-3 text-sm hover:bg-surface-2 transition-colors disabled:opacity-50"
            >
              <p className="font-medium text-fg">Keep existing</p>
              <p className="text-xs text-fg-faint mt-0.5">Discard the import — keep the transaction already in your records.</p>
            </Button>

            <Button variant="unstyled"
              onClick={handleImportSeparate}
              disabled={isBusy || noAccount}
              title={noAccount ? 'Select an account first' : undefined}
              className="w-full text-left rounded-lg border border-warning/40 bg-warning/5 px-4 py-3 text-sm hover:bg-warning/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <p className="font-medium text-fg">Import as separate transaction</p>
              <p className="text-xs text-warning-dim mt-0.5">
                Creates an additional transaction. This may cause account balance discrepancies.
              </p>
            </Button>

            {duplicateIds.length > 0 && (
              <Button variant="unstyled"
                onClick={() => setReplaceConfirmOpen(true)}
                disabled={isBusy || noAccount}
                title={noAccount ? 'Select an account first' : undefined}
                className="w-full text-left rounded-lg border border-negative/30 bg-negative/5 px-4 py-3 text-sm hover:bg-negative/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <p className="font-medium text-fg">Replace existing</p>
                <p className="text-xs text-negative-dim mt-0.5">
                  Soft-deletes the matched {duplicateIds.length === 1 ? 'transaction' : 'transactions'} and imports this one in its place.
                </p>
              </Button>
            )}
          </div>

    </ReviewDialog>
  )
}
