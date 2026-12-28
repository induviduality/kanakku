import { Card } from '../ui/components/Card'
import { EarmarkDrawer } from '../components/drawers/EarmarkDrawer'
import { useEarmarksPageController } from '../features/earmarks/useEarmarksPageController'
import { AlertTriangle, Plus } from 'lucide-react'
import ConfirmDialog from '../ui/components/overlays/ConfirmDialog'
import { EmptyState } from '../ui/molecules/EmptyState'
import { EarmarkCard } from '../components/earmarks/EarmarkCard'
import type { EarmarksPageModel } from '../features/earmarks/useEarmarksPageController'
import { Button } from '../ui/atoms/Button'
import { CollectionPage } from '../ui/templates/CollectionPage'

export default function Earmarks() {
  const model = useEarmarksPageController()

  const { drawerOpen, selectedEarmarkId, setDrawerOpen } = model
  return (
    <>
      <EarmarksPageContent {...model} />
      {!model.isLoading && (
        <EarmarkDrawer
          open={drawerOpen}
          earmarkId={selectedEarmarkId}
          onClose={() => setDrawerOpen(false)}
        />
      )}
    </>
  )
}

function EarmarksPageContent({
  confirmDelete,
  isLoading,
  handleCreate,
  isOvercommitted,
  totalEarmarked,
  totalCash,
  activeEarmarks,
  availableCash,
  earmarks,
  handleToggle,
  handleEdit,
  setDeleteTarget,
  inactiveEarmarks,
  deleteTarget,
}: EarmarksPageModel) {

  if (isLoading) {
    return (
      <div className="earmarks-stack">
        <div className="earmarks-grid">
          {[0, 1, 2].map((i) => (
            <div key={i} className="earmarks-loading" />
          ))}
        </div>
        <div className="two-column-grid">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="earmarks-loading-surface" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <CollectionPage
      as="div"
      className="earmarks-stack"
      header={
        <div className="earmarks-heading-row">
          <div>
            <h1 className="earmarks-earmarks">Earmarks</h1>
            <p className="earmarks-caption">
              Reserve portions of your cash for specific purposes without moving money or recording transactions.
            </p>
          </div>
          <Button
            onClick={handleCreate}
            className="kk-btn earmarks-new-earmark"
          >
            <Plus className="icon-standard" /> New Earmark
          </Button>
        </div>
      }
    >

      {/* Global Overcommit Alert Banner */}
      {isOvercommitted && (
        <Card className="earmarks-row">
          <AlertTriangle className="earmarks-icon" />
          <div className="earmarks-caption-small">
            <p className="earmarks-text">Total Earmarks exceed Cash in Hand</p>
            <p className="earmarks-text-layout">
              You have earmarked ₹{totalEarmarked.toLocaleString('en-IN')}, but your cash balance is ₹{totalCash.toLocaleString('en-IN')}. Consider releasing or reducing earmarks.
            </p>
          </div>
        </Card>
      )}

      {/* Summary KPI Cards */}
      <div className="earmarks-grid-triple-spaced">
        <Card variant="interactive">
          <p className="field-caption">Total Earmarked</p>
          <p className="numeric-text earmarks-title">
            ₹{totalEarmarked.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </p>
          <p className="earmarks-caption-muted-small">
            {activeEarmarks.length} active reservation{activeEarmarks.length === 1 ? '' : 's'}
          </p>
        </Card>

        <Card variant="interactive">
          <p className="field-caption">Available Cash</p>
          <p className={`numeric-text earmarks-title-strong-large ${isOvercommitted ? "earmarks-text-active" : "earmarks-text-inactive"}`}>
            ₹{availableCash.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </p>
          <p className="earmarks-caption-muted-small">
            Safe to spend without touching earmarks
          </p>
        </Card>

        <Card variant="interactive">
          <p className="field-caption">Total Cash in Hand</p>
          <p className="numeric-text earmarks-title">
            ₹{totalCash.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </p>
          <p className="earmarks-caption-muted-small">
            Across all bank & cash accounts
          </p>
        </Card>
      </div>

      {/* Content */}
      {earmarks.length === 0 ? (
        <EmptyState
          title="No earmarks yet"
          description="Earmarks let you mentally set aside money (e.g. ₹50k for emergency fund, ₹10k for laptop) from your cash balance."
          action={
            <Button
              onClick={handleCreate}
              className="kk-btn earmarks-create-earmark"
            >
              <Plus className="icon-standard" /> Create Earmark
            </Button>
          }
        />
      ) : (
        <div className="earmarks-stack-layout">
          {/* Active Earmarks */}
          <div className="content-stack">
            <h2 className="earmarks-heading">
              <span>Active Earmarks</span>
              <span className="earmarks-section-count">({activeEarmarks.length})</span>
            </h2>

            {activeEarmarks.length === 0 ? (
              <p className="earmarks-paused-message">No active earmarks. All earmarks are paused.</p>
            ) : (
              <div className="two-column-grid">
                {activeEarmarks.map((e) => (
                  <EarmarkCard key={e.id} earmark={e} onToggle={handleToggle} onEdit={handleEdit} onDelete={setDeleteTarget} />
                ))}
              </div>
            )}
          </div>

          {/* Inactive / Paused Earmarks */}
          {inactiveEarmarks.length > 0 && (
            <div className="earmarks-stack-bordered">
              <h2 className="earmarks-heading-strong-centered">
                <span>Paused Earmarks</span>
                <span className="earmarks-section-count">({inactiveEarmarks.length})</span>
              </h2>

              <div className="earmarks-grid-interactive-pair-spaced">
                {inactiveEarmarks.map((e) => (
                  <EarmarkCard key={e.id} earmark={e} onToggle={handleToggle} onEdit={handleEdit} onDelete={setDeleteTarget} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <ConfirmDialog
          open
          title="Delete Earmark"
          description={`Delete "${deleteTarget.name}"? The earmarked amount will be released back to available cash. This can be undone within 30 days.`}
          confirmLabel="Delete"
          isDestructive
          onConfirm={confirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </CollectionPage>
  )
}
