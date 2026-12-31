import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import {
useCreateBudget,
useDeleteBudget,
useGetBudgets,
type Budget,
type BudgetCreate,
type DeleteScope,
} from '../../api/budgets'
import { usePeriod } from '../../lib/period-context'
import { useToast } from '../../lib/toast'
import { PREDEFINED_RRULES,customIntervalRrule } from './budgetRecurrence'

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

export function useBudgetsPageController() {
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
  return {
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
    createBudgetPending: createBudget.isPending,
    deleteTarget,
    handleDelete,
    drawerBudgetId,
  }
}

export type BudgetsPageModel = ReturnType<typeof useBudgetsPageController>
