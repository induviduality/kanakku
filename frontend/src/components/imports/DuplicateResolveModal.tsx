import { useDuplicateResolveModalController } from '../../features/imports/useDuplicateResolveModalController'
import ConfirmDialog from '../../ui/components/overlays/ConfirmDialog'
import { parsedField } from '../../features/imports/importFields'
import { ImportTransactionComparison } from './ImportTransactionComparison'
import { MatchedTransaction } from './MatchedTransaction'
import type { DuplicateResolveModalModel } from '../../features/imports/useDuplicateResolveModalController'
import { Button } from '../../ui/atoms/Button'
import { ReviewDialog } from '../../ui/components/overlays/ReviewDialog'

export function DuplicateResolveModal(props: Parameters<typeof useDuplicateResolveModalController>[0]) {
  const model = useDuplicateResolveModalController(props)

  return <DuplicateResolveModalContent {...model} />
}

function DuplicateResolveModalContent({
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
          <Button variant="ghost" onClick={onClose} className="body-text">Cancel</Button>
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
            <p className="duplicate-resolve-modal-caption">
              Imported transaction
            </p>
            <ImportTransactionComparison imported description={parsedField(record, 'description')} date={parsedField(record, 'date')} amount={parsedField(record, 'amount')} type={parsedField(record, 'type') || 'expense'} />
          </div>

          {/* Matched existing transactions */}
          {duplicateIds.length > 0 && (
            <div>
              <p className="duplicate-resolve-modal-caption">
                Matching existing {duplicateIds.length === 1 ? 'transaction' : 'transactions'}
              </p>
              <div className="duplicate-resolve-modal-stack">
                {duplicateIds.map(id => <MatchedTransaction key={id} txnId={id} />)}
              </div>
            </div>
          )}

          {/* Actions */}
          {noAccount && (
            <p className="duplicate-resolve-modal-panel">
              Select an account on the batch before importing.
            </p>
          )}
          <div className="duplicate-resolve-modal-stack-layout">
            <Button variant="unstyled"
              onClick={handleKeepExisting}
              disabled={isBusy}
              className="duplicate-resolve-modal-action"
            >
              <p className="content-title">Keep existing</p>
              <p className="faint-caption-spaced">Discard the import — keep the transaction already in your records.</p>
            </Button>

            <Button variant="unstyled"
              onClick={handleImportSeparate}
              disabled={isBusy || noAccount}
              title={noAccount ? 'Select an account first' : undefined}
              className="duplicate-resolve-import-separate"
            >
              <p className="content-title">Import as separate transaction</p>
              <p className="duplicate-resolve-modal-caption-small">
                Creates an additional transaction. This may cause account balance discrepancies.
              </p>
            </Button>

            {duplicateIds.length > 0 && (
              <Button variant="unstyled"
                onClick={() => setReplaceConfirmOpen(true)}
                disabled={isBusy || noAccount}
                title={noAccount ? 'Select an account first' : undefined}
                className="duplicate-resolve-replace"
              >
                <p className="content-title">Replace existing</p>
                <p className="duplicate-resolve-modal-caption-danger-small">
                  Soft-deletes the matched {duplicateIds.length === 1 ? 'transaction' : 'transactions'} and imports this one in its place.
                </p>
              </Button>
            )}
          </div>

    </ReviewDialog>
  )
}
