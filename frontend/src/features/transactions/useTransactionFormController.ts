import { useEffect,useState } from 'react'
import { useAccounts,usePaymentMethods } from '../../api/accounts'
import { useGetBudgets } from '../../api/budgets'
import { useCategories,useCreateCategory } from '../../api/categories'
import { useCreatePayee,usePayees } from '../../api/payees'
import { useGetPiggyBanks } from '../../api/piggy_banks'
import { useCreateTag,useTags } from '../../api/tags'
import type { SpendingClassification,Transaction,TransactionCreate,TransactionPatch,TransactionType } from '../../api/transactions'
import { SPENDING_CLASSIFICATION_LABELS } from '../../api/transactions'

interface TransactionFormProps {
  initial?: Partial<Transaction>
  onSubmit: (data: TransactionCreate | TransactionPatch) => Promise<{ id: string } | void>
  submitLabel?: string
  isSubmitting?: boolean
}

const TYPE_OPTIONS: TransactionType[] = ['expense', 'income', 'transfer', 'opening_balance']

const LIABILITY_ACCOUNT_TYPES = new Set(['credit_card', 'loan'])

// <input type="datetime-local"> has no timezone concept — it just displays
// whatever "YYYY-MM-DDTHH:mm" it's given as literal wall-clock time. Slicing
// a UTC ISO string (or new Date().toISOString()) into that shape is wrong
// everywhere except UTC: it silently shifts the displayed — and, on submit,
// the re-saved — time by the browser's UTC offset. Format in local time
// instead so display and round-trip submission both stay correct.
function toDatetimeLocalValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function useTransactionFormController({
  initial,
  onSubmit,
  submitLabel = 'Save',
  isSubmitting = false,
}: TransactionFormProps) {
  const { data: accounts = [] } = useAccounts()
  const { data: allCategories = [] } = useCategories()
  const { data: allTags = [] } = useTags()
  const { data: payees = [] } = usePayees()
  const { data: allBudgets = [] } = useGetBudgets(false)
  const { data: allPiggyBanks = [] } = useGetPiggyBanks()
  const createPayeeMutation = useCreatePayee()
  const createCategoryMutation = useCreateCategory()
  const createTagMutation = useCreateTag()

  const [type, setType] = useState<TransactionType>(initial?.type ?? 'expense')
  const [transactedAt, setTransactedAt] = useState(
    initial?.transacted_at
      ? toDatetimeLocalValue(new Date(initial.transacted_at))
      : toDatetimeLocalValue(new Date()),
  )
  const [amount, setAmount] = useState(initial?.amount ?? '')
  const [currency, setCurrency] = useState(initial?.currency ?? '')
  const [accountId, setAccountId] = useState(initial?.account_id ?? '')
  const [toAccountId, setToAccountId] = useState(initial?.to_account_id ?? '')
  const [paymentMethodId, setPaymentMethodId] = useState(initial?.payment_method_id ?? null)
  const [payeeId, setPayeeId] = useState<string | null>(initial?.payee_id ?? null)
  const [description, setDescription] = useState(initial?.description ?? '')
  const [notes, setNotes] = useState(initial?.notes ?? '')
  const [externalRef, setExternalRef] = useState(initial?.external_ref ?? '')
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    initial?.category_ids?.[0] ?? null,
  )
  const [selectedTags, setSelectedTags] = useState<string[]>(initial?.tag_ids ?? [])
  const [selectedBudgetId, setSelectedBudgetId] = useState<string | null>(
    initial?.budget_ids?.[0] ?? null,
  )
  const [spendingClassification, setSpendingClassification] = useState<SpendingClassification | null>(
    initial?.spending_classification ?? null,
  )
  const [selectedPiggyBankId, setSelectedPiggyBankId] = useState<string | null>(
    initial?.piggy_bank_id ?? null,
  )
  const [error, setError] = useState('')

  const { data: paymentMethods = [] } = usePaymentMethods(accountId)

  // Sync state with initial data when it becomes available or changes
  useEffect(() => {
    if (initial) {
      setType(initial.type ?? 'expense')
      if (initial.transacted_at) {
        setTransactedAt(toDatetimeLocalValue(new Date(initial.transacted_at)))
      }
      setAmount(initial.amount ?? '')
      setCurrency(initial.currency ?? '')
      setAccountId(initial.account_id ?? '')
      setToAccountId(initial.to_account_id ?? '')
      setPaymentMethodId(initial.payment_method_id ?? null)
      setPayeeId(initial.payee_id ?? null)
      setDescription(initial.description ?? '')
      setNotes(initial.notes ?? '')
      setExternalRef(initial.external_ref ?? '')
      setSelectedCategoryId(initial.category_ids?.[0] ?? null)
      setSelectedTags(initial.tag_ids ?? [])
      setSelectedBudgetId(initial.budget_ids?.[0] ?? null)
      setSpendingClassification(initial.spending_classification ?? null)
      setSelectedPiggyBankId(initial.piggy_bank_id ?? null)
    }
  }, [initial])

  // When payee changes, auto-populate category from payee defaults — only when
  // the user hasn't already chosen one, to avoid clobbering a manual selection.
  useEffect(() => {
    if (!payeeId) return
    const payee = payees.find((p) => p.id === payeeId)
    if (payee?.default_category_ids?.length && !selectedCategoryId) {
      setSelectedCategoryId(payee.default_category_ids[0])
    }
  }, [payeeId, payees])

  // When account changes, clear payment method (may not belong to new account)
  useEffect(() => {
    if (initial && accountId === initial.account_id) {
      setPaymentMethodId(initial.payment_method_id ?? null)
    } else {
      setPaymentMethodId(null)
    }
  }, [accountId, initial])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (!accountId) { setError('Account is required'); return }
    if (!amount || Number(amount) <= 0) { setError('Amount must be greater than 0'); return }
    if (type === 'transfer' && !toAccountId) { setError('Destination account is required for transfers'); return }

    const payload: TransactionCreate = {
      type,
      transacted_at: new Date(transactedAt).toISOString(),
      amount,
      account_id: accountId,
      ...(currency && { currency }),
      ...(description && { description }),
      ...(notes && { notes }),
      ...(externalRef && { external_ref: externalRef }),
      ...(paymentMethodId && { payment_method_id: paymentMethodId }),
      ...(payeeId && { payee_id: payeeId }),
      ...(type === 'transfer' && toAccountId && { to_account_id: toAccountId }),
      category_ids: selectedCategoryId ? [selectedCategoryId] : [],
      tag_ids: selectedTags,
      ...(selectedBudgetId && { budget_ids: [selectedBudgetId] }),
      spending_classification: spendingClassification,
      ...(selectedPiggyBankId && { piggy_bank_id: selectedPiggyBankId }),
    }

    try {
      await onSubmit(payload)
    } catch {
      setError('Failed to save transaction. Please try again.')
    }
  }

  const payeeOptions = payees.map((p) => ({ id: p.id, label: p.name }))
  const pmOptions = paymentMethods
    .filter((pm) => !pm.deleted_at)
    .map((pm) => ({ id: pm.id, label: pm.name }))

  async function createPayee(name: string) {
    const created = await createPayeeMutation.mutateAsync({ name, type: 'merchant' })
    return { id: created.id, label: created.name }
  }

  async function createCategory(name: string) {
    const created = await createCategoryMutation.mutateAsync({ name })
    return { id: created.id, label: created.name }
  }

  async function createTag(name: string) {
    const created = await createTagMutation.mutateAsync({ name })
    return { id: created.id, label: created.name }
  }

  const sourceAccounts = accounts
    .filter(a => !a.deleted_at && a.is_active)
    .filter(a => type !== 'opening_balance' || !LIABILITY_ACCOUNT_TYPES.has(a.type))
  const destinationAccounts = accounts.filter(a => !a.deleted_at && a.is_active && a.id !== accountId)
  const categoryOptions = allCategories.filter(c => !c.deleted_at).map(c => ({ id: c.id, label: c.icon ? `${c.icon} ${c.name}` : c.name }))
  const tagOptions = allTags.filter(t => !t.deleted_at).map(t => ({ id: t.id, label: t.name }))
  const budgetOptions = allBudgets.map(b => ({ id: b.id, label: b.name }))
  const savingsGoalOptions = allPiggyBanks.filter(p => !p.deleted_at && !p.is_completed).map(p => ({ id: p.id, label: p.name }))

  return {
    handleSubmit,
    TYPE_OPTIONS,
    setType,
    type,
    transactedAt,
    setTransactedAt,
    amount,
    setAmount,
    currency,
    setCurrency,
    accountId,
    setAccountId,
    sourceAccounts,
    destinationAccounts,
    toAccountId,
    setToAccountId,
    pmOptions,
    paymentMethodId,
    setPaymentMethodId,
    payeeOptions,
    payeeId,
    setPayeeId,
    createPayee,
    categoryOptions,
    selectedCategoryId,
    setSelectedCategoryId,
    createCategory,
    description,
    setDescription,
    externalRef,
    setExternalRef,
    notes,
    setNotes,
    tagOptions,
    selectedTags,
    setSelectedTags,
    createTag,
    budgetOptions,
    selectedBudgetId,
    setSelectedBudgetId,
    savingsGoalOptions,
    selectedPiggyBankId,
    setSelectedPiggyBankId,
    spendingClassification,
    classificationOptions: Object.entries(SPENDING_CLASSIFICATION_LABELS) as [SpendingClassification, string][],
    setSpendingClassification,
    error,
    isSubmitting,
    submitLabel,
  }
}

export type TransactionFormModel = ReturnType<typeof useTransactionFormController>
