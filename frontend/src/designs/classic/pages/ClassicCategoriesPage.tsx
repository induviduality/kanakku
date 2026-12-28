import ConfirmDialog from '../../../ui/components/overlays/ConfirmDialog'
import { CategoryFields } from '../../../features/categories/CategoryFields'
import type { CategoriesPageModel } from '../../../features/categories/useCategoriesPageController'
import { Button } from '../../../ui/atoms/Button'
import { CollectionHeader } from '../../../ui/templates/CollectionHeader'
import { CollectionPage } from '../../../ui/templates/CollectionPage'

export function ClassicCategoriesPage({
  confirmDelete,
  seedDefaultCategories,
  active,
  handleSeedDefaults,
  seedDefaultsPending,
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
  createCategoryPending,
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
  patchCategoryPending,
  deleteTarget,
}: CategoriesPageModel) {

  return (
    <CollectionPage
      className="p-4 md:p-6 max-w-3xl mx-auto"
      header={
        <CollectionHeader
          title="Categories"
          variant="compact"
          actions={
            <div className="flex gap-2">
              {active.length === 0 && (
                <Button variant="ghost"
                  onClick={handleSeedDefaults}
                  disabled={seedDefaultsPending}
                  className="disabled:opacity-50 text-sm"
                >
                  {seedDefaultsPending ? 'Seeding…' : 'Seed defaults'}
                </Button>
              )}
              <Button onClick={() => setCreateOpen(true)} className="text-sm">
                + Add category
              </Button>
            </div>
          }
        />
      }
    >

      {isLoading ? (
        <div className="space-y-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-14 animate-pulse bg-surface-2 rounded-xl" />
          ))}
        </div>
      ) : active.length === 0 ? (
        <div className="kk-card py-16 text-center">
          <p className="text-fg-faint text-sm mb-4">No categories yet.</p>
          <Button
            onClick={seedDefaultCategories}
            disabled={seedDefaultsPending}
            className="text-sm"
          >
            {seedDefaultsPending ? 'Seeding…' : 'Seed defaults'}
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {active.map((c) => (
            <div key={c.id} className="kk-card flex items-center gap-3 px-4 py-3">
              {c.color ? (
                <span
                  className="w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-sm"
                  style={{ backgroundColor: c.color + '33', color: c.color }}
                >
                  {c.icon ?? '●'}
                </span>
              ) : (
                <span className="w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-sm bg-surface-2 text-fg-faint">
                  {c.icon ?? '●'}
                </span>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-fg truncate">{c.name}</p>
                {c.applicability && (
                  <p className="text-xs text-fg-faint">{APPLICABILITY_LABELS[c.applicability]}</p>
                )}
              </div>
              <div className="flex gap-1 shrink-0">
                <Button variant="unstyled"
                  onClick={() => openEdit(c)}
                  className="p-1.5 rounded text-fg-muted hover:text-fg hover:bg-surface-2 transition-colors"
                  title="Edit"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                </Button>
                <Button variant="unstyled"
                  onClick={() => setDeleteTarget(c)}
                  className="p-1.5 rounded text-fg-muted hover:text-negative-dim hover:bg-negative/10 transition-colors"
                  title="Delete"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create modal */}
      {createOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={(e) => { if (e.target === e.currentTarget) closeCreate() }}
        >
          <div className="bg-surface rounded-xl shadow-xl w-full max-w-sm border border-border/50">
            <div className="px-5 py-4 border-b border-border/50">
              <h2 className="font-semibold text-fg">Add category</h2>
            </div>
            <form onSubmit={handleCreate} className="px-5 py-4 space-y-4">
              <CategoryFields
                name={name} setName={setName}
                icon={icon} setIcon={setIcon}
                color={color} setColor={setColor}
                applicability={applicability} setApplicability={setApplicability}
              />
              <div className="flex justify-end gap-2 pt-1">
                <Button variant="ghost" type="button" onClick={closeCreate} className="text-sm">Cancel</Button>
                <Button type="submit" disabled={createCategoryPending} className="text-sm disabled:opacity-50">
                  {createCategoryPending ? 'Adding…' : 'Add'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit modal */}
      {editTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={(e) => { if (e.target === e.currentTarget) setEditTarget(null) }}
        >
          <div className="bg-surface rounded-xl shadow-xl w-full max-w-sm border border-border/50">
            <div className="px-5 py-4 border-b border-border/50">
              <h2 className="font-semibold text-fg">Edit category</h2>
            </div>
            <form onSubmit={handleEdit} className="px-5 py-4 space-y-4">
              <CategoryFields
                name={editName} setName={setEditName}
                icon={editIcon} setIcon={setEditIcon}
                color={editColor} setColor={setEditColor}
                applicability={editApplicability} setApplicability={setEditApplicability}
              />
              <div className="flex justify-end gap-2 pt-1">
                <Button variant="ghost" type="button" onClick={() => setEditTarget(null)} className="text-sm">Cancel</Button>
                <Button type="submit" disabled={patchCategoryPending} className="text-sm disabled:opacity-50">
                  {patchCategoryPending ? 'Saving…' : 'Save'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete category"
        description={`Delete "${deleteTarget?.name}"? This can be undone within 30 days.`}
        confirmLabel="Delete"
        isDestructive
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </CollectionPage>
  )
}
