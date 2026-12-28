import { useNavigate,useParams } from '@tanstack/react-router'
import { useEffect,useState } from 'react'
import {
useCreateBudget,
useGetBudget,
usePatchBudget,
type BudgetCreate,
type BudgetPatch,
type EditScope,
} from '../../api/budgets'
import { useCategories } from '../../api/categories'

export function useBudgetFormPageController() {
  const navigate = useNavigate()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { budgetId } = useParams({ strict: false }) as any as { budgetId?: string }
  const isEdit = !!budgetId

  const { data: existing } = useGetBudget(budgetId ?? null)
  const { data: categories = [] } = useCategories()
  const createBudget = useCreateBudget()
  const patchBudget = usePatchBudget()

  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [currency, setCurrency] = useState('INR')
  const [type, setType] = useState<'adhoc' | 'recurring'>('adhoc')
  const [rrule, setRrule] = useState('FREQ=MONTHLY')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [selectedCat, setSelectedCat] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [scopeOpen, setScopeOpen] = useState(false)
  const [pendingPatch, setPendingPatch] = useState<BudgetPatch | null>(null)

  useEffect(() => {
    if (existing) {
      setName(existing.name)
      setAmount(existing.amount)
      setCurrency(existing.currency)
      setType(existing.type)
      setRrule(existing.recurrence_rule ?? 'FREQ=MONTHLY')
      setStartDate(existing.start_date ?? '')
      setEndDate(existing.end_date ?? '')
      setSelectedCat(existing.category_ids[0] ?? null)
    }
  }, [existing])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (isEdit && existing) {
      const patch: BudgetPatch = {
        name,
        amount,
        currency,
        category_ids: selectedCat ? [selectedCat] : [],
      }
      if (rrule) patch.recurrence_rule = rrule
      if (startDate) patch.start_date = startDate
      if (endDate) patch.end_date = endDate

      if (existing.type === 'recurring') {
        setPendingPatch(patch)
        setScopeOpen(true)
        return
      }

      try {
        await patchBudget.mutateAsync({ id: budgetId!, patch })
        navigate({ to: '/budgets' })
      } catch {
        setError('Failed to save budget.')
      }
      return
    }

    const body: BudgetCreate = {
      name,
      amount,
      currency,
      type,
      category_ids: selectedCat ? [selectedCat] : [],
    }
    if (startDate) body.start_date = startDate
    if (endDate) body.end_date = endDate
    if (type === 'recurring' && rrule) body.recurrence_rule = rrule

    try {
      await createBudget.mutateAsync(body)
      navigate({ to: '/budgets' })
    } catch {
      setError('Failed to create budget.')
    }
  }

  async function handleScopeConfirm(scope: EditScope) {
    setScopeOpen(false)
    if (!pendingPatch || !budgetId) return
    try {
      await patchBudget.mutateAsync({ id: budgetId, patch: pendingPatch, scope })
      navigate({ to: '/budgets' })
    } catch {
      setError('Failed to save budget.')
    }
  }
  return {
    isEdit,
    handleSubmit,
    name,
    amount,
    currency,
    setName,
    setAmount,
    setCurrency,
    type,
    setType,
    existing,
    rrule,
    setRrule,
    startDate,
    endDate,
    setStartDate,
    setEndDate,
    categories,
    selectedCat,
    setSelectedCat,
    error,
    navigate,
    createBudgetPending: createBudget.isPending,
    patchBudgetPending: patchBudget.isPending,
    scopeOpen,
    handleScopeConfirm,
    setScopeOpen,
  }
}

export type BudgetFormPageModel = ReturnType<typeof useBudgetFormPageController>
