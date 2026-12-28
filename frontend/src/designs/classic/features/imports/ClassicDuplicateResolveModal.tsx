import ConfirmDialog from '../../../../ui/components/overlays/ConfirmDialog'
import { parsedField } from '../../../../features/imports/importFields'
import { ImportTransactionComparison } from '../../../../features/imports/ImportTransactionComparison'
import { MatchedTransaction } from '../../../../features/imports/MatchedTransaction'
import type { DuplicateResolveModalModel } from '../../../../features/imports/useDuplicateResolveModalController'
import { Button } from '../../../../ui/atoms/Button'
import { ReviewDialog } from '../../../../ui/components/overlays/ReviewDialog'

export function ClassicDuplicateResolveModal({
  onClose,
  replaceConfirmOpen,
  duplicateIds,
  handleReplace,
  setReplaceConfirmOpen,
  record,
  noAccount,
  handleKeepExisting,
  isBusy,
  handleImportSeparate,
}: DuplicateResolveModalModel) {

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
