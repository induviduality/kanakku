import { Badge, type BadgeTone } from '../../ui/atoms/Badge'
import { Card } from '../../ui/components/Card'
import { useDisputeResolveModalController } from '../../features/disputes/useDisputeResolveModalController'
import type { DuplicateTxnSummary, PotentialDuplicateGroup } from '../../api/disputes'
import ConfirmDialog from '../../ui/components/overlays/ConfirmDialog'
import InfoDialog from '../../ui/components/overlays/InfoDialog'
import type { DisputeResolveModalModel } from '../../features/disputes/useDisputeResolveModalController'
import { Button } from '../../ui/atoms/Button'
import { ReviewDialog } from '../../ui/components/overlays/ReviewDialog'

export function DisputeResolveModal(props: Parameters<typeof useDisputeResolveModalController>[0]) {
  const model = useDisputeResolveModalController(props)

  return <DisputeResolveModalContent {...model} />
}


const TYPE_TONE: Record<string, BadgeTone> = {
  income:          'positive',
  expense:         'negative',
  transfer:        'accent',
  opening_balance: 'neutral',
}

function TxnKeepCard({ txn, busy, onKeep }: { txn: DuplicateTxnSummary; busy: boolean; onKeep: () => void }) {
  return (
    <Button variant="unstyled"
      onClick={onKeep}
      disabled={busy}
      className="group txn-keep-card-action"
    >
      <div className="txn-keep-card-heading-row">
        <div className="row-content">
          <p className="txn-keep-card-text">{txn.description || '—'}</p>
          <p className="txn-keep-card-caption">
            {txn.account_name ?? '—'}
            {txn.payee_name && <> · {txn.payee_name}</>}
          </p>
        </div>
        <div className="txn-keep-card-text-right-fixed">
          <p className="numeric-text faint-caption">
            {new Date(txn.transacted_at).toLocaleDateString('en-IN', {
              day: '2-digit', month: 'short', year: 'numeric',
            })}
          </p>
          <Badge tone={TYPE_TONE[txn.type] ?? "neutral"} className="field-control">
            {txn.type}
          </Badge>
        </div>
      </div>
      <p className="txn-keep-card-caption-accent-interactive">
        Keep this one →
      </p>
    </Button>
  )
}

export function GroupCard({ group, onResolve }: { group: PotentialDuplicateGroup; onResolve: () => void }) {
  return (
    <Card variant="interactive">
      <div className="group-card-heading-row">
        <div>
          <p className="numeric-text group-card-caption">{group.date}</p>
          <p className="numeric-text group-card-title">
            ₹{Number(group.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </p>
        </div>
        <Button variant="unstyled"
          onClick={onResolve}
          className="group-card-resolve"
        >
          Resolve
        </Button>
      </div>
      <div className="group-card-stack">
        {group.transactions.map((txn) => (
          <div key={txn.id} className="group-card-panel">
            <div className="group-card-heading-row-centered">
              <p className="group-card-text">{txn.description || '—'}</p>
              <Badge tone={TYPE_TONE[txn.type] ?? "neutral"} className="group-card-content">
                {txn.type}
              </Badge>
            </div>
            <p className="group-card-text-layout">
              {txn.account_name ?? '—'}
              {txn.payee_name && <> · {txn.payee_name}</>}
            </p>
          </div>
        ))}
      </div>
    </Card>
  )
}

function DisputeResolveModalContent({
  onClose,
  busy,
  confirmKeepId,
  group,
  handleKeep,
  setConfirmKeepId,
  blockedMessage,
  setBlockedMessage,
}: DisputeResolveModalModel) {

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
            className="dispute-resolve-modal-keep-both-not-duplicate"
          >
            Keep both (not a duplicate)
          </Button>
          <Button variant="ghost" onClick={onClose} disabled={busy} className="body-text">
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
