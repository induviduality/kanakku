import { useState } from 'react'
import {
useCategories,
useCreateCategory,
useDeleteCategory,
usePatchCategory,
useSeedDefaultCategories,
type Category,
} from '../../api/categories'
import { useToast } from '../../lib/toast'

const APPLICABILITY_LABELS: Record<string, string> = {
  expense: 'Expenses',
  income: 'Income',
  both: 'Both',
}

export function useCategoriesPageController() {
  const { data: categories = [], isLoading } = useCategories()
  const createCategory = useCreateCategory()
  const patchCategory = usePatchCategory()
  const deleteCategory = useDeleteCategory()
  const seedDefaults = useSeedDefaultCategories()
  const { toast } = useToast()

  function handleSeedDefaults() {
    seedDefaults.mutate(undefined, {
      onSuccess: () => toast('Default categories added.'),
      onError: () => toast('Failed to seed default categories. Please try again.', 'error'),
    })
  }

  const [createOpen, setCreateOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<Category | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null)

  const [name, setName] = useState('')
  const [icon, setIcon] = useState('')
  const [color, setColor] = useState('')
  const [applicability, setApplicability] = useState<Category['applicability']>(null)

  const [editName, setEditName] = useState('')
  const [editIcon, setEditIcon] = useState('')
  const [editColor, setEditColor] = useState('')
  const [editApplicability, setEditApplicability] = useState<Category['applicability']>(null)

  function openEdit(c: Category) {
    setEditTarget(c)
    setEditName(c.name)
    setEditIcon(c.icon ?? '')
    setEditColor(c.color ?? '')
    setEditApplicability(c.applicability)
  }

  function closeCreate() {
    setCreateOpen(false)
    setName('')
    setIcon('')
    setColor('')
    setApplicability(null)
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    try {
      await createCategory.mutateAsync({
        name,
        icon: icon || undefined,
        color: color || undefined,
        applicability: applicability ?? undefined,
      })
      closeCreate()
      toast('Category created.')
    } catch {
      toast('Failed to create category. Please try again.', 'error')
    }
  }

  async function handleEdit(e: React.FormEvent) {
    e.preventDefault()
    if (!editTarget) return
    try {
      await patchCategory.mutateAsync({
        id: editTarget.id,
        patch: {
          name: editName,
          icon: editIcon || undefined,
          color: editColor || undefined,
          applicability: editApplicability ?? undefined,
        },
      })
      setEditTarget(null)
      toast('Category updated.')
    } catch {
      toast('Failed to update category. Please try again.', 'error')
    }
  }

  const active = categories.filter((c) => !c.deleted_at)
  function seedDefaultCategories() {
    seedDefaults.mutate()
  }

  async function confirmDelete() {
    if (deleteTarget) {
      try {
        await deleteCategory.mutateAsync(deleteTarget.id)
        toast('Category deleted.')
      } catch {
        toast('Failed to delete category. Please try again.', 'error')
      }
    }
    setDeleteTarget(null)
  }

  return {
    confirmDelete,
    seedDefaultCategories,
    active,
    handleSeedDefaults,
    seedDefaultsPending: seedDefaults.isPending,
    setCreateOpen,
    isLoading,
    APPLICABILITY_LABELS,
    openEdit,
    setDeleteTarget,
    createOpen,
    closeCreate,
    handleCreate,
    name,
    setName,
    icon,
    setIcon,
    color,
    setColor,
    applicability,
    setApplicability,
    createCategoryPending: createCategory.isPending,
    editTarget,
    setEditTarget,
    handleEdit,
    editName,
    setEditName,
    editIcon,
    setEditIcon,
    editColor,
    setEditColor,
    editApplicability,
    setEditApplicability,
    patchCategoryPending: patchCategory.isPending,
    deleteTarget,
  }
}

export type CategoriesPageModel = ReturnType<typeof useCategoriesPageController>
