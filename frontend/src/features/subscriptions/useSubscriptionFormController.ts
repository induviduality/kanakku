import { useEffect,useState,type ReactNode } from 'react'
import { useAccounts } from '../../api/accounts'
import type { BillingCycle,Subscription,SubscriptionCreate } from '../../api/subscriptions'

interface Props {
  initial?: Subscription | null
  variant: 'inline' | 'page'
  isLoading: boolean
  onSubmit: (data: SubscriptionCreate) => void
  cancel: ReactNode
  submitLabel: string
  active?: boolean
}

export function useSubscriptionFormController({ initial: existing, variant, isLoading, onSubmit, cancel, submitLabel, active = true }: Props) {
  const { data: accounts = [] } = useAccounts(active)
  const fieldIds = variant === 'inline' ? {
    name: 'sub-name',
    amount: 'sub-amount',
    currency: 'sub-currency',
    billingCycle: 'sub-cycle',
    billingDay: 'sub-day',
    account: 'sub-account',
  } : {
    name: 'name',
    amount: 'amount',
    currency: 'currency',
    billingCycle: 'billing-cycle',
    billingDay: 'billing-day',
    account: 'account',
  }
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [currency, setCurrency] = useState('INR')
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly')
  const [billingDay, setBillingDay] = useState('1')
  const [accountId, setAccountId] = useState('')
  const [url, setUrl] = useState('')
  const [notes, setNotes] = useState('')

  useEffect(() => {
    if (existing) {
      setName(existing.name)
      setAmount(existing.amount)
      setCurrency(existing.currency)
      setBillingCycle(existing.billing_cycle)
      setBillingDay(String(existing.billing_day))
      setAccountId(existing.account_id)
      setUrl(existing.url ?? '')
      setNotes(existing.notes ?? '')
    }
  }, [existing])

  function resetDraft() {
    setName('')
    setAmount('')
    setCurrency('INR')
    setBillingCycle('monthly')
    setBillingDay('1')
    setAccountId('')
    setUrl('')
    setNotes('')
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (variant === 'inline' && !accountId) return
    const data: SubscriptionCreate = {
      name,
      amount,
      currency,
      billing_cycle: billingCycle,
      billing_day: parseInt(billingDay, 10),
      account_id: accountId,
      ...(variant === 'page' ? { url: url || undefined, notes: notes || undefined } : {}),
    }
    onSubmit(data)
  }

  return {
    resetDraft,
    handleSubmit,
    fieldIds,
    name,
    setName,
    amount,
    setAmount,
    currency,
    setCurrency,
    billingCycle,
    setBillingCycle,
    billingDay,
    setBillingDay,
    accountId,
    setAccountId,
    accounts,
    variant,
    url,
    setUrl,
    notes,
    setNotes,
    cancel,
    isLoading,
    submitLabel,
  }
}

export type SubscriptionFormModel = ReturnType<typeof useSubscriptionFormController>
