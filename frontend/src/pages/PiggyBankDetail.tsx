import { usePiggyBankDetailPageController } from '../features/piggy-banks/usePiggyBankDetailPageController'
import { Link } from '@tanstack/react-router'
import { Pencil, Trash2 } from 'lucide-react'
import ConfirmDialog from '../ui/components/overlays/ConfirmDialog'
import { AddContributionForm } from '../components/piggy-banks/AddContributionForm'
import { ContributionList } from '../components/piggy-banks/ContributionList'
import type { PiggyBankDetailPageModel } from '../features/piggy-banks/usePiggyBankDetailPageController'
import { Button } from '../ui/atoms/Button'
import { ProgressRing } from '../ui/atoms/ProgressRing'
import { DetailPage } from '../ui/templates/DetailPage'

export default function PiggyBankDetail() {
  const model = usePiggyBankDetailPageController()

  return <PiggyBankDetailPageContent {...model} />
}

function PiggyBankDetailPageContent({
  confirmDelete,
  confirmRemoveContribution,
  pigLoading,
  pig,
  setDeleteOpen,
  showForm,
  setShowForm,
  contribLoading,
  contributions,
  setRemoveTarget,
  removeTarget,
  deleteOpen,
}: PiggyBankDetailPageModel) {

  if (pigLoading) return <p className="page-loading">Loading piggy bank…</p>
  if (!pig) return <p className="piggy-bank-detail-text">Piggy bank not found.</p>

  return (
    <DetailPage
      as="div"
      className="collection-page-standard"
      back={
        <div className="section-spacing">
          <Link to="/piggy-banks" className="action-link">
            ← Back to piggy banks
          </Link>
        </div>
      }
      heading={
        <div className="piggy-bank-detail-panel">
          <div className="piggy-bank-detail-row">
            <ProgressRing pct={pig.progress_pct} />
            <div>
              <h1 className="section-heading">{pig.name}</h1>
              {pig.is_completed && (
                <span className="piggy-bank-detail-caption">
                  Goal reached!
                </span>
              )}
              <p className="piggy-bank-detail-text-layout">
                {pig.currency} {parseFloat(pig.current_amount).toLocaleString('en-IN')} / {parseFloat(pig.target_amount).toLocaleString('en-IN')}
              </p>
              {(parseFloat(pig.amount_from_earmarks || '0') > 0 || parseFloat(pig.amount_from_transactions || '0') > 0) && (
                <div className="piggy-bank-detail-row-centered-small">
                  <span className="piggy-bank-detail-text-surface">
                    ₹{parseFloat(pig.amount_from_transactions || '0').toLocaleString('en-IN')} from transactions
                  </span>
                  {parseFloat(pig.amount_from_earmarks || '0') > 0 && (
                    <Link
                      to="/earmarks"
                      className="piggy-bank-detail-earmarked"
                    >
                      ₹{parseFloat(pig.amount_from_earmarks || '0').toLocaleString('en-IN')} earmarked 🏷️
                    </Link>
                  )}
                </div>
              )}
              {pig.date_started && (
                <p className="piggy-bank-detail-text-muted">Started: {pig.date_started}</p>
              )}
              {pig.target_date && (
                <p className="piggy-bank-target-date">Target date: {pig.target_date}</p>
              )}
            </div>
          </div>
          {pig.notes && <p className="piggy-bank-detail-notes">{pig.notes}</p>}
          <div className="piggy-bank-detail-row-layout">
            <Link
              to="/piggy-banks/$piggyId/edit" params={{ piggyId: pig.id }}
              className="action-icon-edit"
              title="Edit"
            >
              <Pencil className="icon-standard" />
            </Link>
            <Button variant="unstyled"
              onClick={() => setDeleteOpen(true)}
              className="action-icon-delete"
              title="Delete"
            >
              <Trash2 className="icon-standard" />
            </Button>
          </div>
        </div>
      }
    >

      <div className="spaced-heading-row">
        <h2 className="piggy-bank-detail-contributions">Contributions</h2>
        {!showForm && (
          <Button variant="unstyled"
            onClick={() => setShowForm(true)}
            className="piggy-bank-detail-add-contribution"
          >
            Add contribution
          </Button>
        )}
      </div>

      {showForm && (
        <div className="section-spacing">
          <AddContributionForm piggyId={pig.id} onDone={() => setShowForm(false)} />
        </div>
      )}

      {contribLoading ? (
        <p className="muted-text">Loading contributions…</p>
      ) : contributions.length === 0 ? (
        <p className="piggy-bank-detail-text-muted-center">No contributions yet.</p>
      ) : (
        <ContributionList contributions={contributions} onRemove={setRemoveTarget} />
      )}

      {removeTarget && (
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

      <ConfirmDialog
        open={deleteOpen}
        title="Delete piggy bank"
        description={`Delete "${pig.name}"? Contributions will be unlinked but the linked transactions will not be deleted. This can be undone within 30 days.`}
        confirmLabel="Delete"
        isDestructive
        onConfirm={confirmDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </DetailPage>
  )
}
