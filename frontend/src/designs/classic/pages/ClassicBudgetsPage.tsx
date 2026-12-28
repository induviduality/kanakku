import { Link } from '@tanstack/react-router'
import { Pencil,Trash2 } from 'lucide-react'
import { useState } from 'react'
import {
type Budget,
type DeleteScope
} from '../../../api/budgets'
import ConfirmDialog from '../../../components/ConfirmDialog'
import { EmptyState } from '../../../components/EmptyState'
import EntityModal from '../../../components/EntityModal'
import { BudgetDrawer } from '../../../components/drawers/BudgetDrawer'
import { BudgetCoreFields,BudgetDateFields } from '../../../features/budgets/BudgetFields'
import { BudgetScheduleFields } from '../../../features/budgets/BudgetRecurrenceFields'
import type { BudgetsPageModel } from '../../../features/budgets/useBudgetsPageController'
import { rruleLabel } from '../../../lib/rrule'
import { Button } from '../../../ui/atoms/Button'
import { Input } from '../../../ui/atoms/Input'
import { ProgressBar as ProgressMeter } from '../../../ui/atoms/ProgressBar'
import { SegmentedControl } from '../../../ui/molecules/SegmentedControl'
import { CollectionHeader } from '../../../ui/templates/CollectionHeader'
import { CollectionPage } from '../../../ui/templates/CollectionPage'

// ── Progress bar ─────────────────────────────────────────────────────────────

function ProgressBar({ spent, amount }: { spent: number; amount: number }) {
  const pct   = amount > 0 ? Math.min(100, (spent / amount) * 100) : 0
  const color = pct >= 90 ? 'bg-red-500' : pct >= 70 ? 'bg-amber-400' : 'bg-green-500'
  return (
    <ProgressMeter percent={pct} label="budget progress" trackClassName="w-full bg-gray-100 rounded-full h-2 overflow-hidden" fillClassName={`h-2 rounded-full ${color}`} />
  )
}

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
    >
      <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-sm">
        <h2 className="text-lg font-semibold mb-4">Delete recurring budget</h2>
        <div className="space-y-2 mb-6">
          {(
            [
              ['instance',            'This instance only'],
              ['future_only',         'This and future instances'],
              ['current_and_future',  'All instances'],
            ] as [DeleteScope, string][]
          ).map(([val, label]) => (
            <label key={val} className="flex items-center gap-2 cursor-pointer">
              <Input variant="unstyled"
                type="radio"
                name="delete-scope"
                value={val}
                checked={scope === val}
                onChange={() => setScope(val)}
              />
              <span className="text-sm text-gray-700">{label}</span>
            </label>
          ))}
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="unstyled" onClick={onCancel} className="text-sm text-gray-500 hover:text-gray-700">
            Cancel
          </Button>
          <Button variant="unstyled"
            onClick={() => onConfirm(scope)}
            className="rounded-md bg-red-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-700"
          >
            Delete
          </Button>
        </div>
      </div>
    </div>
  )
}

// ── Styles ────────────────────────────────────────────────────────────────────

const LABEL_CLS  = 'block text-sm font-medium text-gray-700'

export function ClassicBudgetsPage({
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
  drawerBudgetId,
}: BudgetsPageModel) {

  return (
    <CollectionPage
      className="p-6 max-w-3xl mx-auto"
      header={
        <CollectionHeader
          title="Budgets"
          variant="budget"
          actions={
            <Button variant="unstyled"
              onClick={() => { resetForm(); setCreateOpen(true) }}
              className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Add budget
            </Button>
          }
        />
      }
    >

      {/* Budget list */}
      {isLoading ? (
        <p className="text-gray-500">Loading budgets…</p>
      ) : budgets.length === 0 ? (
        <EmptyState title="No budgets" description="No budgets were active during this period." />
      ) : (
        <div className="space-y-4">
          {budgets.map(b => {
            const spent  = parseFloat(b.current_spent) || 0
            const total  = parseFloat(b.amount) || 0
            return (
              <div
                key={b.id}
                className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm cursor-pointer hover:border-indigo-200 transition-colors"
                onClick={() => setDrawerBudgetId(b.id)}
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-semibold text-gray-900">{b.name}</p>
                    <p className="text-xs text-gray-400">
                      {b.type === 'recurring'
                        ? `Recurring${b.recurrence_rule ? ` · ${rruleLabel(b.recurrence_rule)}` : ''}`
                        : 'Ad-hoc'}
                      {!b.is_active && ' · Inactive'}
                    </p>
                  </div>
                  <div className="flex gap-1" onClick={e => e.stopPropagation()}>
                    <Link
                      to="/budgets/$budgetId/edit"
                      params={{ budgetId: b.id }}
                      className="p-1.5 rounded text-fg-muted hover:text-fg hover:bg-surface-2 transition-colors"
                      title="Edit"
                    >
                      <Pencil className="w-4 h-4" />
                    </Link>
                    <Button variant="unstyled"
                      onClick={() => setDeleteTarget(b)}
                      className="p-1.5 rounded text-fg-muted hover:text-negative-dim hover:bg-negative/10 transition-colors"
                      title="Delete"
                      aria-label={`Delete ${b.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <ProgressBar spent={spent} amount={total} />
                <p className="text-right text-xs text-gray-500 mt-1">
                  ₹{spent.toLocaleString('en-IN')} / ₹{total.toLocaleString('en-IN')}
                </p>
              </div>
            )
          })}
        </div>
      )}

      {/* Create modal */}
      <EntityModal
        open={createOpen}
        onClose={() => { setCreateOpen(false); resetForm() }}
        title="Add budget"
      >
        <form onSubmit={handleCreate} className="space-y-4">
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

          {createError && <p role="alert" className="text-sm text-red-600">{createError}</p>}

          <div className="flex justify-end gap-2">
            <Button variant="unstyled"
              type="button"
              onClick={() => { setCreateOpen(false); resetForm() }}
              className="text-sm text-gray-500"
            >
              Cancel
            </Button>
            <Button variant="unstyled"
              type="submit"
              disabled={createBudgetPending}
              className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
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

      <BudgetDrawer budgetId={drawerBudgetId} onClose={() => setDrawerBudgetId(null)} />
    </CollectionPage>
  )
}
