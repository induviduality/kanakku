import { useState } from 'react'
import {
useAccounts,
useCreateAccount,
useDeleteAccount,
usePatchAccount,
type Account,
} from '../../api/accounts'
import { useToast } from '../../lib/toast'

export function useAccountsPageController() {
  const { data: accounts = [], isLoading } = useAccounts()
  const createAccount = useCreateAccount()
  const patchAccount = usePatchAccount()
  const deleteAccount = useDeleteAccount()
  const { toast } = useToast()

  const [createOpen, setCreateOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<Account | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Account | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [drawerAccount, setDrawerAccount] = useState<Account | null>(null)

  // Create form state
  const [name, setName] = useState('')
  const [type, setType] = useState<Account['type']>('bank')
  const [currency, setCurrency] = useState('INR')
  const [openingBalance, setOpeningBalance] = useState('0')

  // Edit form state
  const [editName, setEditName] = useState('')
  const [editActive, setEditActive] = useState(true)

  function openEdit(acc: Account) {
    setEditTarget(acc)
    setEditName(acc.name)
    setEditActive(acc.is_active)
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    try {
      await createAccount.mutateAsync({ name, type, currency, opening_balance: parseFloat(openingBalance) || 0 })
      setName('')
      setType('bank')
      setCurrency('INR')
      setOpeningBalance('0')
      setCreateOpen(false)
      toast('Account created.')
    } catch {
      toast('Failed to create account. Please try again.', 'error')
    }
  }

  async function handleEdit(e: React.FormEvent) {
    e.preventDefault()
    if (!editTarget) return
    try {
      await patchAccount.mutateAsync({ id: editTarget.id, patch: { name: editName, is_active: editActive } })
      setEditTarget(null)
      toast('Account updated.')
    } catch {
      toast('Failed to update account. Please try again.', 'error')
    }
  }
  async function confirmDelete() {
    if (deleteTarget) {
      try {
        await deleteAccount.mutateAsync(deleteTarget.id)
        toast('Account deleted.')
      } catch {
        toast('Failed to delete account. Please try again.', 'error')
      }
    }
    setDeleteTarget(null)
  }

  return {
    confirmDelete,
    setCreateOpen,
    isLoading,
    accounts,
    setDrawerAccount,
    setExpandedId,
    expandedId,
    openEdit,
    setDeleteTarget,
    createOpen,
    handleCreate,
    name,
    setName,
    type,
    setType,
    currency,
    setCurrency,
    openingBalance,
    setOpeningBalance,
    createAccountPending: createAccount.isPending,
    editTarget,
    setEditTarget,
    handleEdit,
    editName,
    setEditName,
    editActive,
    setEditActive,
    patchAccountPending: patchAccount.isPending,
    deleteTarget,
    drawerAccount,
  }
}

export type AccountsPageModel = ReturnType<typeof useAccountsPageController>
