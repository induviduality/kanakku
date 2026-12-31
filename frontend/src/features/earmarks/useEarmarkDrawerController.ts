import { useEffect,useState } from 'react'
import { useAccounts,type Account } from '../../api/accounts'
import {
useCreateEarmark,
useDeleteEarmark,
useGetEarmark,
usePatchEarmark,
useToggleEarmark,
} from '../../api/earmarks'
import { useGetPiggyBanks } from '../../api/piggy_banks'
import { useToast } from '../../lib/toast'
import { earmarkError } from './earmarkError'

interface Props {
  open: boolean
  earmarkId: string | null
  onClose: () => void
}

const PRESET_COLORS = [
  '#3B82F6', // Blue
  '#10B981', // Green
  '#F59E0B', // Amber
  '#EC4899', // Pink
  '#8B5CF6', // Purple
  '#6366F1', // Indigo
  '#14B8A6', // Teal
  '#EF4444', // Red
]

export function useEarmarkDrawerController({ open, earmarkId, onClose }: Props) {
  const { data: earmark, isLoading } = useGetEarmark(earmarkId)
  const { data: accounts = [] } = useAccounts()
  const { data: piggyBanks = [] } = useGetPiggyBanks()

  const createEarmark = useCreateEarmark()
  const patchEarmark = usePatchEarmark()
  const toggleEarmark = useToggleEarmark()
  const deleteEarmark = useDeleteEarmark()
  const { toast } = useToast()

  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [currency, setCurrency] = useState('INR')
  const [accountId, setAccountId] = useState<string>('')
  const [piggyBankId, setPiggyBankId] = useState<string>('')
  const [icon, setIcon] = useState('')
  const [color, setColor] = useState(PRESET_COLORS[0])
  const [notes, setNotes] = useState('')
  const [deleteOpen, setDeleteOpen] = useState(false)

  const isEdit = !!earmarkId

  // Only allow non-liability asset accounts (bank, cash)
  const assetAccounts = accounts.filter(
    (a: Account) => a.type === 'bank' || a.type === 'cash'
  )

  useEffect(() => {
    if (earmark && isEdit) {
      setName(earmark.name)
      setAmount(earmark.amount)
      setCurrency(earmark.currency)
      setAccountId(earmark.account_id ?? '')
      setPiggyBankId(earmark.piggy_bank_id ?? '')
      setIcon(earmark.icon ?? '')
      setColor(earmark.color ?? PRESET_COLORS[0])
      setNotes(earmark.notes ?? '')
    } else if (!isEdit) {
      setName('')
      setAmount('')
      setCurrency('INR')
      setAccountId('')
      setPiggyBankId('')
      setIcon('')
      setColor(PRESET_COLORS[0])
      setNotes('')
    }
  }, [earmark, isEdit, open])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      toast('Please enter a name.', 'error')
      return
    }
    const parsedAmount = parseFloat(amount)
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      toast('Amount must be positive.', 'error')
      return
    }

    if (isEdit && earmarkId) {
      patchEarmark.mutate(
        {
          id: earmarkId,
          patch: {
            name: name.trim(),
            amount: amount,
            currency,
            account_id: accountId ? accountId : null,
            piggy_bank_id: piggyBankId ? piggyBankId : null,
            icon: icon.trim() || null,
            color,
            notes: notes.trim() || null,
          },
        },
        {
          onSuccess: () => {
            toast('Earmark updated.')
            onClose()
          },
          onError: (err) => {
            const detail = earmarkError(err, 'Failed to update earmark.')
            toast(detail, 'error')
          },
        }
      )
    } else {
      createEarmark.mutate(
        {
          name: name.trim(),
          amount: amount,
          currency,
          account_id: accountId ? accountId : null,
          piggy_bank_id: piggyBankId ? piggyBankId : null,
          icon: icon.trim() || null,
          color,
          notes: notes.trim() || null,
        },
        {
          onSuccess: () => {
            toast('Earmark created.')
            onClose()
          },
          onError: (err) => {
            const detail = earmarkError(err, 'Failed to create earmark.')
            toast(detail, 'error')
          },
        }
      )
    }
  }

  const handleToggle = () => {
    if (!earmarkId) return
    toggleEarmark.mutate(earmarkId, {
      onSuccess: (updated) => {
        toast(updated.is_active ? 'Earmark activated.' : 'Earmark paused.')
      },
      onError: (err) => {
        const detail = earmarkError(err, 'Failed to toggle earmark.')
        toast(detail, 'error')
      },
    })
  }
  function confirmDelete() {
    if (!earmark) return
    deleteEarmark.mutate(earmark.id, {
      onSuccess: () => {
        setDeleteOpen(false)
        onClose()
        toast('Earmark deleted.')
      },
      onError: () => toast('Failed to delete earmark. Please try again.', 'error'),
    })
  }

  return {
    confirmDelete,
    open,
    onClose,
    isEdit,
    earmark,
    isLoading,
    handleSubmit,
    handleToggle,
    name,
    setName,
    amount,
    setAmount,
    currency,
    setCurrency,
    accountId,
    setAccountId,
    assetAccounts,
    piggyBankId,
    setPiggyBankId,
    piggyBanks,
    icon,
    setIcon,
    PRESET_COLORS,
    setColor,
    color,
    notes,
    setNotes,
    createEarmarkPending: createEarmark.isPending,
    patchEarmarkPending: patchEarmark.isPending,
    setDeleteOpen,
    deleteOpen,
  }
}

export type EarmarkDrawerModel = ReturnType<typeof useEarmarkDrawerController>
