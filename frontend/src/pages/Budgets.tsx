import { BudgetScheduleFields } from '../features/budgets/BudgetRecurrenceFields'
import { PREDEFINED_RRULES, customIntervalRrule } from '../features/budgets/budgetRecurrence'
import { BudgetCoreFields, BudgetDateFields } from '../features/budgets/BudgetFields'
import { CollectionPage } from '../ui/templates/CollectionPage'
import { CollectionHeader } from '../ui/templates/CollectionHeader'
import { SegmentedControl } from '../ui/molecules/SegmentedControl'
import { Input } from '../ui/atoms/Input'
import { Button } from '../ui/atoms/Button'
import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { rruleLabel } from '../lib/rrule'
import { usePeriod } from '../lib/period-context'
import { Pencil, Trash2 } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import {
  useGetBudgets,
  useCreateBudget,
  useDeleteBudget,
  type Budget,
  type BudgetCreate,
  type DeleteScope,
} from '../api/budgets'
import ConfirmDialog from '../components/ConfirmDialog'
import EntityModal from '../components/EntityModal'
import { EmptyState } from '../components/EmptyState'
import { BudgetDrawer } from '../components/drawers/BudgetDrawer'
import { useToast } from '../lib/toast'
import { ProgressBar as ProgressMeter } from '../ui/atoms/ProgressBar'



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


// Returns false only when the period filter is active AND the budget's dates
// are entirely outside it, so newly created budgets appear immediately.
function budgetMatchesPeriod(budget: Budget, fromDate?: string, toDate?: string): boolean {
  if (!fromDate && !toDate) return true
  const s = budget.start_date
  const e = budget.end_date
  if (toDate && s && s > toDate) return false
  if (fromDate && e && e < fromDate) return false
  return true
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function Budgets() {
  // ── Period from global nav ───────────────────────────────────────────────
  const { dashboardParams, rangeStart, rangeEndExclusive } = usePeriod()
  const fromDate = dashboardParams.start_date
  const toDate   = dashboardParams.end_date

  // ── Data hooks ───────────────────────────────────────────────────────────
  const qc = useQueryClient()
  const { data: budgets = [], isLoading } = useGetBudgets(true, fromDate, rangeStart, rangeEndExclusive)
  const createBudget  = useCreateBudget()
  const deleteBudget  = useDeleteBudget()
  const { toast } = useToast()

  // ── UI state ─────────────────────────────────────────────────────────────
  const [createOpen,     setCreateOpen]     = useState(false)
  const [deleteTarget,   setDeleteTarget]   = useState<Budget | null>(null)
  const [drawerBudgetId, setDrawerBudgetId] = useState<string | null>(null)

  // ── Create form state ─────────────────────────────────────────────────────
  const [name,         setName]         = useState('')
  const [amount,       setAmount]       = useState('')
  const [currency,     setCurrency]     = useState('INR')
  const [budgetType,   setBudgetType]   = useState<'adhoc' | 'recurring'>('adhoc')
  // recurring sub-options
  const [scheduleKind, setScheduleKind] = useState<'predefined' | 'custom'>('predefined')
  const [predefined,   setPredefined]   = useState(PREDEFINED_RRULES[2].value) // Monthly
  const [customDays,   setCustomDays]   = useState('14')
  // dates
  const [startDate,    setStartDate]    = useState('')
  const [endDate,      setEndDate]      = useState('')
  const [createError,  setCreateError]  = useState('')

  function resetForm() {
    setName(''); setAmount(''); setCurrency('INR')
    setBudgetType('adhoc'); setScheduleKind('predefined')
    setPredefined(PREDEFINED_RRULES[2].value); setCustomDays('14')
    setStartDate(''); setEndDate(''); setCreateError('')
  }

  function buildRrule() {
    if (budgetType !== 'recurring') return undefined
    if (scheduleKind === 'predefined') return predefined
    const days = parseInt(customDays, 10)
    return isNaN(days) || days < 1 ? undefined : customIntervalRrule(days)
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setCreateError('')
    const rrule = buildRrule()
    if (budgetType === 'recurring' && !rrule) {
      setCreateError('Please enter a valid interval (≥ 1 day).')
      return
    }
    const body: BudgetCreate = { name, amount, currency, type: budgetType }
    if (startDate)       body.start_date       = startDate
    if (endDate)         body.end_date         = endDate
    if (rrule)           body.recurrence_rule  = rrule
    try {
      const newBudget = await createBudget.mutateAsync(body)
      resetForm()
      setCreateOpen(false)
      if (budgetMatchesPeriod(newBudget, fromDate, toDate)) {
        qc.setQueryData(
          ['budgets', { includeInactive: true, fromDate, spentFrom: rangeStart, spentTo: rangeEndExclusive }],
          (old: Budget[] | undefined) => (old ? [...old, newBudget] : [newBudget]),
        )
      }
      toast('Budget created.')
    } catch {
      setCreateError('Failed to create budget.')
      toast('Failed to create budget. Please try again.', 'error')
    }
  }

  async function handleDelete(scope: DeleteScope) {
    if (!deleteTarget) return
    try {
      await deleteBudget.mutateAsync({ id: deleteTarget.id, scope })
      toast('Budget deleted.')
    } catch {
      toast('Failed to delete budget. Please try again.', 'error')
    }
    setDeleteTarget(null)
  }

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
              disabled={createBudget.isPending}
              className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {createBudget.isPending ? 'Adding…' : 'Add'}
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
