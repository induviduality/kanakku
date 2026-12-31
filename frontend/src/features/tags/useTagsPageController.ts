import { useState } from 'react'
import { useCreateTag,useDeleteTag,usePatchTag,useTags,type Tag } from '../../api/tags'
import { useToast } from '../../lib/toast'

export function useTagsPageController() {
  const { data: tags = [], isLoading } = useTags()
  const createTag = useCreateTag()
  const patchTag = usePatchTag()
  const deleteTag = useDeleteTag()
  const { toast } = useToast()

  const [createOpen, setCreateOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<Tag | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Tag | null>(null)

  const [name, setName] = useState('')
  const [color, setColor] = useState('')
  const [editName, setEditName] = useState('')
  const [editColor, setEditColor] = useState('')

  function openEdit(t: Tag) {
    setEditTarget(t)
    setEditName(t.name)
    setEditColor(t.color ?? '')
  }

  function closeCreate() {
    setCreateOpen(false)
    setName('')
    setColor('')
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    try {
      await createTag.mutateAsync({ name, color: color || undefined })
      closeCreate()
      toast('Tag created.')
    } catch {
      toast('Failed to create tag. Please try again.', 'error')
    }
  }

  async function handleEdit(e: React.FormEvent) {
    e.preventDefault()
    if (!editTarget) return
    try {
      await patchTag.mutateAsync({ id: editTarget.id, patch: { name: editName, color: editColor || undefined } })
      setEditTarget(null)
      toast('Tag updated.')
    } catch {
      toast('Failed to update tag. Please try again.', 'error')
    }
  }

  const active = tags.filter((t) => !t.deleted_at)
  async function confirmDelete() {
    if (deleteTarget) {
      try {
        await deleteTag.mutateAsync(deleteTarget.id)
        toast('Tag deleted.')
      } catch { toast('Failed to delete tag. Please try again.', 'error') }
    }
    setDeleteTarget(null)
  }

  return {
    confirmDelete,
    setCreateOpen,
    isLoading,
    active,
    openEdit,
    setDeleteTarget,
    createOpen,
    closeCreate,
    handleCreate,
    name,
    setName,
    color,
    setColor,
    createTagPending: createTag.isPending,
    editTarget,
    setEditTarget,
    handleEdit,
    editName,
    setEditName,
    editColor,
    setEditColor,
    patchTagPending: patchTag.isPending,
    deleteTarget,
  }
}

export type TagsPageModel = ReturnType<typeof useTagsPageController>
