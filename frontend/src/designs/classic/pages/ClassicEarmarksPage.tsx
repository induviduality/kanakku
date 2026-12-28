import { AlertTriangle,Plus } from 'lucide-react'
import ConfirmDialog from '../../../components/ConfirmDialog'
import { EarmarkDrawer } from '../../../components/earmarks/EarmarkDrawer'
import { EmptyState } from '../../../components/EmptyState'
import { EarmarkCard } from '../../../features/earmarks/EarmarkCard'
import type { EarmarksPageModel } from '../../../features/earmarks/useEarmarksPageController'
import { Button } from '../../../ui/atoms/Button'
import { CollectionPage } from '../../../ui/templates/CollectionPage'

export function ClassicEarmarksPage({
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
  drawerOpen,
  selectedEarmarkId,
  setDrawerOpen,
  deleteTarget,
}: EarmarksPageModel) {

  if (isLoading) {
    return (
      <div className="p-4 md:p-6 space-y-6 max-w-5xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-lg bg-surface-2" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-36 animate-pulse rounded-lg bg-surface-2" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <CollectionPage
      as="div"
      className="p-4 md:p-6 space-y-6 max-w-5xl mx-auto"
      header={
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-fg tracking-tight">Earmarks</h1>
            <p className="text-xs md:text-sm text-fg-faint mt-1">
              Reserve portions of your cash for specific purposes without moving money or recording transactions.
            </p>
          </div>
          <Button
            onClick={handleCreate}
            className="kk-btn self-start sm:self-auto flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> New Earmark
          </Button>
        </div>
      }
    >

      {/* Global Overcommit Alert Banner */}
      {isOvercommitted && (
        <div className="kk-panel bg-negative/10 border-negative/30 flex items-start gap-3 py-3 px-4">
          <AlertTriangle className="w-5 h-5 text-negative shrink-0 mt-0.5" />
          <div className="text-xs">
            <p className="font-semibold text-negative">Total Earmarks exceed Cash in Hand</p>
            <p className="text-fg-dim mt-0.5">
              You have earmarked ₹{totalEarmarked.toLocaleString('en-IN')}, but your cash balance is ₹{totalCash.toLocaleString('en-IN')}. Consider releasing or reducing earmarks.
            </p>
          </div>
        </div>
      )}

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
        <div className="kk-card">
          <p className="kk-label">Total Earmarked</p>
          <p className="text-2xl font-bold text-fg mt-1 kk-mono">
            ₹{totalEarmarked.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </p>
          <p className="text-xs text-fg-faint mt-1">
            {activeEarmarks.length} active reservation{activeEarmarks.length === 1 ? '' : 's'}
          </p>
        </div>

        <div className="kk-card">
          <p className="kk-label">Available Cash</p>
          <p className={`text-2xl font-bold mt-1 kk-mono ${isOvercommitted ? 'text-negative' : 'text-positive-dim'}`}>
            ₹{availableCash.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </p>
          <p className="text-xs text-fg-faint mt-1">
            Safe to spend without touching earmarks
          </p>
        </div>

        <div className="kk-card">
          <p className="kk-label">Total Cash in Hand</p>
          <p className="text-2xl font-bold text-fg mt-1 kk-mono">
            ₹{totalCash.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </p>
          <p className="text-xs text-fg-faint mt-1">
            Across all bank & cash accounts
          </p>
        </div>
      </div>

      {/* Content */}
      {earmarks.length === 0 ? (
        <EmptyState
          title="No earmarks yet"
          description="Earmarks let you mentally set aside money (e.g. ₹50k for emergency fund, ₹10k for laptop) from your cash balance."
          action={
            <Button
              onClick={handleCreate}
              className="kk-btn inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Create Earmark
            </Button>
          }
        />
      ) : (
        <div className="space-y-6">
          {/* Active Earmarks */}
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-fg flex items-center gap-2">
              <span>Active Earmarks</span>
              <span className="text-xs font-normal text-fg-faint">({activeEarmarks.length})</span>
            </h2>

            {activeEarmarks.length === 0 ? (
              <p className="text-xs text-fg-faint italic">No active earmarks. All earmarks are paused.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeEarmarks.map((e) => (
                  <EarmarkCard key={e.id} earmark={e} onToggle={handleToggle} onEdit={handleEdit} onDelete={setDeleteTarget} />
                ))}
              </div>
            )}
          </div>

          {/* Inactive / Paused Earmarks */}
          {inactiveEarmarks.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-border">
              <h2 className="text-sm font-semibold text-fg-muted flex items-center gap-2">
                <span>Paused Earmarks</span>
                <span className="text-xs font-normal text-fg-faint">({inactiveEarmarks.length})</span>
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 opacity-60 hover:opacity-100 transition-opacity">
                {inactiveEarmarks.map((e) => (
                  <EarmarkCard key={e.id} earmark={e} onToggle={handleToggle} onEdit={handleEdit} onDelete={setDeleteTarget} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Drawer */}
      <EarmarkDrawer
        open={drawerOpen}
        earmarkId={selectedEarmarkId}
        onClose={() => setDrawerOpen(false)}
      />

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
