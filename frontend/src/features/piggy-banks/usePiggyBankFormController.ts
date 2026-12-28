import { useEffect,useState,type ReactNode } from 'react'
import type { PiggyBank,PiggyBankCreate } from '../../api/piggy_banks'

interface Props {
  initial?: PiggyBank | null
  variant: 'inline' | 'page'
  isLoading: boolean
  onSubmit: (data: PiggyBankCreate) => void
  cancel: ReactNode
  submitLabel: string
}

export function usePiggyBankFormController({ initial: existing, variant, isLoading, onSubmit, cancel, submitLabel }: Props) {
  const fieldIds = variant === 'inline' ? {
    name: 'pig-name',
    targetAmount: 'pig-target',
    currency: 'pig-currency',
    dateStarted: 'pig-started',
    targetDate: 'pig-date',
  } : {
    name: 'name',
    targetAmount: 'target-amount',
    currency: 'currency',
    dateStarted: 'date-started',
    targetDate: 'target-date',
  }
  const [name, setName] = useState('')
  const [targetAmount, setTargetAmount] = useState('')
  const [currency, setCurrency] = useState('INR')
  const [dateStarted, setDateStarted] = useState('')
  const [targetDate, setTargetDate] = useState('')
  const [notes, setNotes] = useState('')

  useEffect(() => {
    if (existing) {
      setName(existing.name)
      setTargetAmount(existing.target_amount)
      setCurrency(existing.currency)
      setDateStarted(existing.date_started ?? '')
      setTargetDate(existing.target_date ?? '')
      setNotes(existing.notes ?? '')
    }
  }, [existing])

  function resetDraft() {
    setName('')
    setTargetAmount('')
    setCurrency('INR')
    setDateStarted('')
    setTargetDate('')
    setNotes('')
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const data: PiggyBankCreate = {
      name,
      target_amount: targetAmount,
      currency,
      date_started: dateStarted || undefined,
      target_date: targetDate || undefined,
      ...(variant === 'page' ? { notes: notes || undefined } : {}),
    }
    onSubmit(data)
  }

  return {
    resetDraft,
    handleSubmit,
    fieldIds,
    name,
    setName,
    targetAmount,
    setTargetAmount,
    currency,
    setCurrency,
    dateStarted,
    setDateStarted,
    targetDate,
    setTargetDate,
    variant,
    notes,
    setNotes,
    cancel,
    isLoading,
    submitLabel,
  }
}

export type PiggyBankFormModel = ReturnType<typeof usePiggyBankFormController>
