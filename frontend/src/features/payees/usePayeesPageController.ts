import { useState } from 'react'
import { useCreatePayee,useDeletePayee,usePatchPayee,usePayees,type Payee } from '../../api/payees'
import { type Column } from '../../components/DataTable'
import { useToast } from '../../lib/toast'

export function usePayeesPageController() {
  const [search, setSearch] = useState('')
  const { data: payees = [], isLoading } = usePayees(search || undefined)
  const createPayee = useCreatePayee()
  const patchPayee = usePatchPayee()
  const deletePayee = useDeletePayee()
  const { toast } = useToast()

  const [createOpen, setCreateOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<Payee | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Payee | null>(null)
  const [drawerPayee, setDrawerPayee] = useState<Payee | null>(null)

  const [name, setName] = useState('')
  const [type, setType] = useState<Payee['type']>('merchant')
  const [notes, setNotes] = useState('')

  const [editName, setEditName] = useState('')
  const [editType, setEditType] = useState<Payee['type']>('merchant')
  const [editNotes, setEditNotes] = useState('')

  function openEdit(p: Payee) {
    setEditTarget(p)
    setEditName(p.name)
    setEditType(p.type)
    setEditNotes(p.notes ?? '')
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    try {
      await createPayee.mutateAsync({ name, type, notes: notes || undefined })
      setName('')
      setType('merchant')
      setNotes('')
      setCreateOpen(false)
      toast('Payee created.')
    } catch {
      toast('Failed to create payee. Please try again.', 'error')
    }
  }

  async function handleEdit(e: React.FormEvent) {
    e.preventDefault()
    if (!editTarget) return
    try {
      await patchPayee.mutateAsync({ id: editTarget.id, patch: { name: editName, type: editType, notes: editNotes || undefined } })
      setEditTarget(null)
      toast('Payee updated.')
    } catch {
      toast('Failed to update payee. Please try again.', 'error')
    }
  }

  const columns: Column<Payee>[] = [
    { key: 'name', header: 'Name', render: (p) => p.name },
    { key: 'type', header: 'Type', render: (p) => p.type },
    { key: 'notes', header: 'Notes', render: (p) => p.notes ?? '—' },
    { key: 'status', header: 'Status', render: (p) => (p.is_active ? 'Active' : 'Inactive') },
  ]
  async function confirmDelete() {
    if (deleteTarget) {
      try {
        await deletePayee.mutateAsync(deleteTarget.id)
        toast('Payee deleted.')
      } catch {
        toast('Failed to delete payee. Please try again.', 'error')
      }
    }
    setDeleteTarget(null)
  }

  return {
    confirmDelete,
    setCreateOpen,
    search,
    setSearch,
    isLoading,
    columns,
    payees,
    setDrawerPayee,
    openEdit,
    setDeleteTarget,
    createOpen,
    handleCreate,
    name,
    type,
    notes,
    setName,
    setType,
    setNotes,
    createPayeePending: createPayee.isPending,
    editTarget,
    setEditTarget,
    handleEdit,
    editName,
    editType,
    editNotes,
    setEditName,
    setEditType,
    setEditNotes,
    patchPayeePending: patchPayee.isPending,
    deleteTarget,
    drawerPayee,
  }
}

export type PayeesPageModel = ReturnType<typeof usePayeesPageController>
