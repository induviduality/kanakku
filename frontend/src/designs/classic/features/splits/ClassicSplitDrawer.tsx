import { ChevronRight,Edit,Trash2 } from 'lucide-react'
import ConfirmDialog from '../../../../ui/components/overlays/ConfirmDialog'
import { Drawer,DrawerSection } from '../../../../ui/components/overlays/Drawer'
import { SplitForm } from '../../../../components/SplitForm'
import { TransactionDrawer } from '../../../../components/drawers/TransactionDrawer'
import { DrawerShareRow } from '../../../../features/splits/DrawerShareRow'
import { formatSplitAmount as fmt } from '../../../../features/splits/splitDisplay'
import type { SplitDrawerModel } from '../../../../features/splits/useSplitDrawerController'
import { Button } from '../../../../ui/atoms/Button'

export function ClassicSplitDrawer({
  confirmDelete,
  splitId,
  onClose,
  isEditing,
  split,
  setIsEditing,
  setDeleteOpen,
  isLoading,
  totalAmount,
  netExpense,
  sharePayeeName,
  payeeOptions,
  handleCreatePayee,
  txnMap,
  setViewTxn,
  expandedShareId,
  toggleShare,
  setDetailsOpen,
  detailsOpen,
  deleteOpen,
  viewTxn,
}: SplitDrawerModel) {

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
        onConfirm={confirmDelete}
        onCancel={() => setDeleteOpen(false)}
      />

      <TransactionDrawer
        transaction={viewTxn}
        onClose={() => setViewTxn(null)}
      />
    </Drawer>
  )
}
