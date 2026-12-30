import { Badge } from '../../ui/atoms/Badge'
import { Card } from '../../ui/components/Card'
import { usePiggyBankDrawerController } from '../../features/piggy-banks/usePiggyBankDrawerController'
import { Trash2 } from 'lucide-react'
import ConfirmDialog from '../../ui/components/overlays/ConfirmDialog'
import { Drawer } from '../../ui/components/overlays/Drawer'
import { KeyValueRow } from '../../ui/molecules/KeyValueRow'
import { DetailSection } from '../../ui/molecules/DetailSection'
import { ContributionList } from '../piggy-banks/ContributionList'
import type { PiggyBankDrawerModel } from '../../features/piggy-banks/usePiggyBankDrawerController'
import { Button } from '../../ui/atoms/Button'
import { ProgressRing } from '../../ui/atoms/ProgressRing'

export function PiggyBankDrawer(props: Parameters<typeof usePiggyBankDrawerController>[0]) {
  const model = usePiggyBankDrawerController(props)

  return <PiggyBankDrawerContent {...model} />
}

function PiggyBankDrawerContent({
  confirmDelete,
  confirmRemoveContribution,
  piggyId,
  onClose,
  pig,
  isLoading,
  contributions,
  contribLoading,
  setRemoveTarget,
  setDeleteOpen,
  removeTarget,
  deleteOpen,
}: PiggyBankDrawerModel) {

  return (
    <Drawer open={!!piggyId} onClose={onClose} title={pig?.name ?? 'Savings goal'}>
      {isLoading ? (
        <div className="drawer-list-content">
          {[0, 1, 2].map(i => <div key={i} className="loading-row" />)}
        </div>
      ) : pig ? (
        <div className="drawer-content">
          {/* Hero */}
          <Card className="piggy-bank-drawer-row">
            <div className="piggy-bank-drawer-content">
              <ProgressRing pct={pig.progress_pct} variant="goal-drawer" />
              <div className="piggy-bank-drawer-row-centered">
                <span className="numeric-text piggy-bank-drawer-caption">{pig.progress_pct.toFixed(0)}%</span>
              </div>
            </div>
            <div className="shrinkable-content">
              <p className="small-heading">{pig.name}</p>
              {pig.is_completed && (
                <Badge className="field-control" tone="positive">Completed</Badge>
              )}
              <p className="numeric-text spaced-muted-caption">
                {pig.currency} {parseFloat(pig.current_amount).toLocaleString('en-IN')}
                {' '}<span className="piggy-bank-drawer-text">/ {parseFloat(pig.target_amount).toLocaleString('en-IN')}</span>
              </p>
              {pig.target_date && (
                <p className="piggy-bank-drawer-caption-muted-small">Target: {pig.target_date}</p>
              )}
            </div>
          </Card>

          {/* Details */}
          <DetailSection label="Details">
            <Card >
              <KeyValueRow label="Currency" value={pig.currency} />
              <KeyValueRow
                label="Progress"
                value={<span className="numeric-text">{pig.progress_pct.toFixed(1)}%</span>}
              />
              {parseFloat(pig.amount_from_transactions || '0') > 0 && (
                <KeyValueRow
                  label="From transactions"
                  value={<span className="numeric-text">₹{parseFloat(pig.amount_from_transactions || '0').toLocaleString('en-IN')}</span>}
                />
              )}
              {parseFloat(pig.amount_from_earmarks || '0') > 0 && (
                <KeyValueRow
                  label="From earmarks"
                  value={<span className="numeric-text piggy-bank-drawer-text-accent">₹{parseFloat(pig.amount_from_earmarks || '0').toLocaleString('en-IN')} 🏷️</span>}
                />
              )}
              {pig.target_date && <KeyValueRow label="Target date" value={pig.target_date} />}
              {pig.notes && <KeyValueRow label="Notes" value={pig.notes} />}
            </Card>
          </DetailSection>

          {/* Contributions */}
          <DetailSection label={`Contributions (${contributions.length})`}>
            {contribLoading ? (
              <div className="piggy-bank-drawer-loading" />
            ) : contributions.length === 0 ? (
              <p className="faint-caption">No contributions yet.</p>
            ) : (
              <ContributionList contributions={contributions} onRemove={setRemoveTarget} variant="drawer" />
            )}
          </DetailSection>

          {/* Danger zone */}
          <div className="piggy-bank-drawer-content-bordered">
            <Button variant="unstyled"
              onClick={() => setDeleteOpen(true)}
              className="piggy-bank-drawer-delete-piggy-bank"
            >
              <Trash2 className="icon-small" /> Delete piggy bank
            </Button>
          </div>
        </div>
      ) : (
        <p className="piggy-bank-drawer-text-danger">Savings goal not found.</p>
      )}

      {removeTarget && pig && (
        <ConfirmDialog
          open
          title="Remove contribution"
          description="Remove this contribution? The amount will be deducted from the total."
          confirmLabel="Remove"
          isDestructive
          onConfirm={confirmRemoveContribution}
          onCancel={() => setRemoveTarget(null)}
        />
      )}

      {pig && (
        <ConfirmDialog
          open={deleteOpen}
          title="Delete piggy bank"
          description={`Delete "${pig.name}"? Contributions will be unlinked but the linked transactions will not be deleted. This can be undone within 30 days.`}
          confirmLabel="Delete"
          isDestructive
          onConfirm={confirmDelete}
          onCancel={() => setDeleteOpen(false)}
        />
      )}
    </Drawer>
  )
}
