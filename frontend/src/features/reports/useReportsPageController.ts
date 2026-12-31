import { useState } from 'react'
import type { Dashboard } from '../../api/reports'
import { useCreateDashboard,useDeleteDashboard,useGetDashboards } from '../../api/reports'
import { useToast } from '../../lib/toast'

export function useReportsPageController() {
  const { data: dashboards, isLoading } = useGetDashboards()
  const createDashboard = useCreateDashboard()
  const deleteDashboard = useDeleteDashboard()
  const { toast } = useToast()
  const [showCreate, setShowCreate] = useState(false)
  const [newName, setNewName] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<Dashboard | null>(null)

  async function handleCreate() {
    if (!newName.trim()) return
    try {
      await createDashboard.mutateAsync({ name: newName.trim(), description: newDesc.trim() || undefined })
      setNewName('')
      setNewDesc('')
      setShowCreate(false)
      toast('Dashboard created.')
    } catch {
      toast('Failed to create dashboard. Please try again.', 'error')
    }
  }
  function confirmDelete() {
    if (!deleteTarget) return
    deleteDashboard.mutate(deleteTarget.id, {
      onSuccess: () => { setDeleteTarget(null); toast('Dashboard deleted.') },
      onError: () => toast('Failed to delete dashboard. Please try again.', 'error'),
    })
  }

  return {
    confirmDelete,
    setShowCreate,
    showCreate,
    newName,
    setNewName,
    newDesc,
    setNewDesc,
    handleCreate,
    createDashboardPending: createDashboard.isPending,
    isLoading,
    dashboards,
    setDeleteTarget,
    deleteTarget,
  }
}

export type ReportsPageModel = ReturnType<typeof useReportsPageController>
