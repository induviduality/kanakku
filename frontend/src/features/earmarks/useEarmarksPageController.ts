import { useState } from 'react'
import { useGetDashboard } from '../../api/dashboard'
import { useDeleteEarmark,useGetEarmarks,useToggleEarmark,type Earmark } from '../../api/earmarks'
import { useToast } from '../../lib/toast'
import { earmarkError } from './earmarkError'

export function useEarmarksPageController() {
  const { data: earmarks = [], isLoading } = useGetEarmarks()
  const { data: dashboard } = useGetDashboard()
  const toggleEarmark = useToggleEarmark()
  const deleteEarmark = useDeleteEarmark()
  const { toast } = useToast()

  const [drawerOpen, setDrawerOpen] = useState(false)
  const [selectedEarmarkId, setSelectedEarmarkId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Earmark | null>(null)

  const activeEarmarks = earmarks.filter((e) => e.is_active)
  const inactiveEarmarks = earmarks.filter((e) => !e.is_active)

  const totalEarmarked = activeEarmarks.reduce(
    (sum, e) => sum + parseFloat(e.amount),
    0
  )

  const totalCash = dashboard
    ? dashboard.account_balances
        .filter((a) => a.type === 'bank' || a.type === 'cash')
        .reduce((s, a) => s + parseFloat(a.balance), 0)
    : 0

  const availableCash = totalCash - totalEarmarked
  const isOvercommitted = totalEarmarked > totalCash

  const handleEdit = (id: string) => {
    setSelectedEarmarkId(id)
    setDrawerOpen(true)
  }

  const handleCreate = () => {
    setSelectedEarmarkId(null)
    setDrawerOpen(true)
  }

  const handleToggle = (id: string) => {
    toggleEarmark.mutate(id, {
      onSuccess: (res) => {
        toast(res.is_active ? 'Earmark activated.' : 'Earmark paused.')
      },
      onError: (err) => {
        const detail = earmarkError(err, 'Failed to toggle earmark.')
        toast(detail, 'error')
      },
    })
  }
  function confirmDelete() {
    if (!deleteTarget) return
    deleteEarmark.mutate(deleteTarget.id, {
      onSuccess: () => {
        setDeleteTarget(null)
        toast('Earmark deleted.')
      },
      onError: () => toast('Failed to delete earmark.', 'error'),
    })
  }

  return {
    confirmDelete,
    isLoading,
    handleCreate,
    isOvercommitted,
    totalEarmarked,
    totalCash,
    activeEarmarks,
    availableCash,
    earmarks,
    handleToggle,
    handleEdit,
    setDeleteTarget,
    inactiveEarmarks,
    drawerOpen,
    selectedEarmarkId,
    setDrawerOpen,
    deleteTarget,
  }
}

export type EarmarksPageModel = ReturnType<typeof useEarmarksPageController>
