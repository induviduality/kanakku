import { BudgetCard } from '../components/budgets/BudgetCard'
import { BudgetDrawer } from '../components/drawers/BudgetDrawer'
import { useBudgetsPageController } from '../features/budgets/useBudgetsPageController'
import { useState } from 'react'
import type { Budget, DeleteScope } from '../api/budgets'
import ConfirmDialog from '../ui/components/overlays/ConfirmDialog'
import { EmptyState } from '../ui/molecules/EmptyState'
import EntityModal from '../ui/components/overlays/EntityModal'
import { BudgetCoreFields, BudgetDateFields } from '../components/budgets/BudgetFields'
import { BudgetScheduleFields } from '../components/budgets/BudgetRecurrenceFields'
import type { BudgetsPageModel } from '../features/budgets/useBudgetsPageController'
import { Button } from '../ui/atoms/Button'
import { Input } from '../ui/atoms/Input'
import { SegmentedControl } from '../ui/molecules/SegmentedControl'
import { CollectionHeader } from '../ui/templates/CollectionHeader'
import { CollectionPage } from '../ui/templates/CollectionPage'

export default function Budgets() {
  const model = useBudgetsPageController()

  const { drawerBudgetId, setDrawerBudgetId } = model
  return (
    <>
      <BudgetsPageContent {...model} />
      <BudgetDrawer budgetId={drawerBudgetId} onClose={() => setDrawerBudgetId(null)} />
    </>
  )
}

// ── Progress bar ─────────────────────────────────────────────────────────────

// ── Delete-scope dialog ───────────────────────────────────────────────────────

function DeleteScopeDialog({
  budget,
  onConfirm,
  onCancel,
}: {
  budget: Budget
  onConfirm: (scope: DeleteScope) => void
  onCancel: () => void
}) {
  const [scope, setScope] = useState<DeleteScope>('current_and_future')

  if (budget.type === 'adhoc') {
    return (
      <ConfirmDialog
        open
        title="Delete budget"
        description={`Delete "${budget.name}"? This can be undone within 30 days.`}
        confirmLabel="Delete"
        isDestructive
        onConfirm={() => onConfirm('current_and_future')}
        onCancel={onCancel}
      />
    )
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="delete-scope-dialog-overlay"
    >
      <div className="delete-scope-dialog-content">
        <h2 className="delete-scope-dialog-delete-recurring-budget">Delete recurring budget</h2>
        <div className="delete-scope-dialog-stack">
          {(
            [
              ['instance',            'This instance only'],
              ['future_only',         'This and future instances'],
              ['current_and_future',  'All instances'],
            ] as [DeleteScope, string][]
          ).map(([val, label]) => (
            <label key={val} className="delete-scope-dialog-label">
              <Input variant="unstyled"
                type="radio"
                name="delete-scope"
                value={val}
                checked={scope === val}
                onChange={() => setScope(val)}
              />
              <span className="delete-scope-dialog-text">{label}</span>
            </label>
          ))}
        </div>
        <div className="form-actions">
          <Button variant="unstyled" onClick={onCancel} className="action-cancel">
            Cancel
          </Button>
          <Button variant="unstyled"
            onClick={() => onConfirm(scope)}
            className="delete-scope-dialog-delete"
          >
            Delete
          </Button>
        </div>
      </div>
    </div>
  )
}

// ── Styles ────────────────────────────────────────────────────────────────────

const LABEL_CLS  = 'field-label-standard'

function BudgetsPageContent({
  resetForm,
  setCreateOpen,
  isLoading,
  budgets,
  setDrawerBudgetId,
  setDeleteTarget,
  createOpen,
  handleCreate,
  name,
  amount,
  currency,
  setName,
  setAmount,
  setCurrency,
  budgetType,
  setBudgetType,
  scheduleKind,
  setScheduleKind,
  predefined,
  setPredefined,
  customDays,
  setCustomDays,
  startDate,
  endDate,
  setStartDate,
  setEndDate,
  createError,
  createBudgetPending,
  deleteTarget,
  handleDelete,
}: BudgetsPageModel) {

  return (
    <CollectionPage
      className="collection-page-standard"
      header={
        <CollectionHeader
          title="Budgets"
          variant="budget"
          actions={
            <Button variant="unstyled"
              onClick={() => { resetForm(); setCreateOpen(true) }}
              className="form-submit-action"
            >
              Add budget
            </Button>
          }
        />
      }
    >

      {/* Budget list */}
      {isLoading ? (
        <p className="muted-text">Loading budgets…</p>
      ) : budgets.length === 0 ? (
        <EmptyState title="No budgets" description="No budgets were active during this period." />
      ) : (
        <div className="form-stack">
          {budgets.map(b => (
            <BudgetCard key={b.id} b={b} onOpen={() => setDrawerBudgetId(b.id)} onDelete={() => setDeleteTarget(b)} />
          ))}
        </div>
      )}

      {/* Create modal */}
      <EntityModal
        open={createOpen}
        onClose={() => { setCreateOpen(false); resetForm() }}
        title="Add budget"
      >
        <form onSubmit={handleCreate} className="form-stack">
          {/* Name */}
          <BudgetCoreFields name={name} amount={amount} currency={currency} onNameChange={setName} onAmountChange={setAmount} onCurrencyChange={setCurrency} />

          {/* Type */}
          <div>
            <label className={LABEL_CLS}>Type</label>
            <SegmentedControl
              options={[{ value: 'adhoc', label: 'Ad-hoc' }, { value: 'recurring', label: 'Recurring' }]}
              value={budgetType}
              onChange={setBudgetType}
            />
          </div>

          {/* Recurring schedule */}
          {budgetType === 'recurring' && <BudgetScheduleFields scheduleKind={scheduleKind} setScheduleKind={setScheduleKind} predefined={predefined} setPredefined={setPredefined} customDays={customDays} setCustomDays={setCustomDays} />}

          {/* Dates */}
          <BudgetDateFields startDate={startDate} endDate={endDate} onStartChange={setStartDate} onEndChange={setEndDate} startLabel={budgetType === 'recurring' ? 'First period starts' : 'Start date'} showEnd={budgetType === 'adhoc'} />

          {createError && <p role="alert" className="form-error">{createError}</p>}

          <div className="form-actions">
            <Button variant="unstyled"
              type="button"
              onClick={() => { setCreateOpen(false); resetForm() }}
              className="secondary-text"
            >
              Cancel
            </Button>
            <Button variant="unstyled"
              type="submit"
              disabled={createBudgetPending}
              className="submit-action"
            >
              {createBudgetPending ? 'Adding…' : 'Add'}
            </Button>
          </div>
        </form>
      </EntityModal>

      {deleteTarget && (
        <DeleteScopeDialog
          budget={deleteTarget}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

    </CollectionPage>
  )
}
