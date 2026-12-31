import { Card } from '../../ui/components/Card'
import { useSplitDrawerController } from '../../features/splits/useSplitDrawerController'
import { ChevronRight, Edit, Trash2 } from 'lucide-react'
import ConfirmDialog from '../../ui/components/overlays/ConfirmDialog'
import { Drawer } from '../../ui/components/overlays/Drawer'
import { DetailSection } from '../../ui/molecules/DetailSection'
import { SplitForm } from '../forms/SplitForm'
import { TransactionDrawer } from './TransactionDrawer'
import { DrawerShareRow } from '../splits/DrawerShareRow'
import { formatSplitAmount as fmt } from '../../features/splits/splitDisplay'
import type { SplitDrawerModel } from '../../features/splits/useSplitDrawerController'
import { Button } from '../../ui/atoms/Button'

export function SplitDrawer(props: Parameters<typeof useSplitDrawerController>[0]) {
  const model = useSplitDrawerController(props)

  return <SplitDrawerContent {...model} />
}

function SplitDrawerContent({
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
        <div className="compact-inline-items">
          {split && !isEditing && (
            <Button variant="unstyled"
              onClick={() => setIsEditing(true)}
              className="split-drawer-edit-split"
              title="Edit split"
            >
              <Edit className="icon-standard-alt" />
            </Button>
          )}
          <Button variant="unstyled"
            onClick={() => setDeleteOpen(true)}
            className="split-drawer-delete-split"
            title="Delete split"
          >
            <Trash2 className="icon-standard-alt" />
          </Button>
        </div>
      }
    >
      {isLoading ? (
        <div className="drawer-list-content">
          {[0, 1, 2].map(i => (
            <div key={i} className="loading-row" />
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
          <div className="drawer-content">
            {/* Summary panel */}
            <Card className="compact-stack">
              <div className="label-value-line">
                <span className="muted-caption">Total expense</span>
                <span className="numeric-text small-heading">₹{fmt(totalAmount)}</span>
              </div>
              <hr className="separator" />
              <div className="label-value-line">
                <span className="muted-caption">Your net expense</span>
                <span className="numeric-text split-drawer-text">₹{fmt(netExpense)}</span>
              </div>
            </Card>

            {/* Shares */}
            <DetailSection label="Shares">
              <Card >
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
              </Card>
            </DetailSection>

            {/* Notes (only if present — it doubles as the drawer title too) */}
            {split.notes && (
              <DetailSection label="Notes">
                <p className="detail-notes">{split.notes}</p>
              </DetailSection>
            )}

            {/* Metadata accordion */}
            <div className="split-drawer-content">
              <Button variant="unstyled"
                onClick={() => setDetailsOpen(v => !v)}
                className="split-drawer-action"
              >
                <span>Details</span>
                <ChevronRight className={`split-drawer-content-layout ${detailsOpen ? "split-drawer-content-active" : ""}`} />
              </Button>
              {detailsOpen && (
                <div className="split-drawer-stack">
                  {split.expense_transaction_ids.map(id => (
                    <p key={id} className="numeric-text muted-caption">Expense: {id.slice(0, 16)}…</p>
                  ))}
                  <p className="numeric-text muted-caption">ID: {split.id.slice(0, 16)}…</p>
                  <p className="muted-caption">
                    Created {new Date(split.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </p>
                </div>
              )}
            </div>
          </div>
        )
      ) : (
        <p className="split-drawer-text-danger">Split not found.</p>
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
