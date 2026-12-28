import { CategoryCard } from '../components/categories/CategoryCard'
import { Card } from '../ui/components/Card'
import { useCategoriesPageController } from '../features/categories/useCategoriesPageController'
import ConfirmDialog from '../ui/components/overlays/ConfirmDialog'
import { CategoryFields } from '../components/categories/CategoryFields'
import type { CategoriesPageModel } from '../features/categories/useCategoriesPageController'
import { Button } from '../ui/atoms/Button'
import { CollectionHeader } from '../ui/templates/CollectionHeader'
import { CollectionPage } from '../ui/templates/CollectionPage'

export default function Categories() {
  const model = useCategoriesPageController()

  return <CategoriesPageContent {...model} />
}

function CategoriesPageContent({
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
      className="collection-page-responsive"
      header={
        <CollectionHeader
          title="Categories"
          variant="compact"
          actions={
            <div className="inline-actions">
              {active.length === 0 && (
                <Button variant="ghost"
                  onClick={handleSeedDefaults}
                  disabled={seedDefaultsPending}
                  className="categories-action"
                >
                  {seedDefaultsPending ? 'Seeding…' : 'Seed defaults'}
                </Button>
              )}
              <Button onClick={() => setCreateOpen(true)} className="body-text">
                + Add category
              </Button>
            </div>
          }
        />
      }
    >

      {isLoading ? (
        <div className="compact-stack">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="categories-loading" />
          ))}
        </div>
      ) : active.length === 0 ? (
        <Card className="categories-text" variant="interactive">
          <p className="categories-text-muted">No categories yet.</p>
          <Button
            onClick={seedDefaultCategories}
            disabled={seedDefaultsPending}
            className="body-text"
          >
            {seedDefaultsPending ? 'Seeding…' : 'Seed defaults'}
          </Button>
        </Card>
      ) : (
        <div className="categories-grid">
          {active.map(c => (
            <CategoryCard key={c.id} c={c} onEdit={() => openEdit(c)} onDelete={() => setDeleteTarget(c)} applicabilityLabel={c.applicability ? APPLICABILITY_LABELS[c.applicability] : undefined} />
          ))}
        </div>
      )}

      {/* Create modal */}
      {createOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="blocking-overlay"
          onClick={(e) => { if (e.target === e.currentTarget) closeCreate() }}
        >
          <div className="categories-panel">
            <div className="section-header-bordered">
              <h2 className="categories-add-category">Add category</h2>
            </div>
            <form onSubmit={handleCreate} className="categories-form">
              <CategoryFields
                name={name} setName={setName}
                icon={icon} setIcon={setIcon}
                color={color} setColor={setColor}
                applicability={applicability} setApplicability={setApplicability}
              />
              <div className="form-actions-spaced">
                <Button variant="ghost" type="button" onClick={closeCreate} className="body-text">Cancel</Button>
                <Button type="submit" disabled={createCategoryPending} className="categories-action-layout">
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
          className="blocking-overlay"
          onClick={(e) => { if (e.target === e.currentTarget) setEditTarget(null) }}
        >
          <div className="categories-panel">
            <div className="section-header-bordered">
              <h2 className="categories-add-category">Edit category</h2>
            </div>
            <form onSubmit={handleEdit} className="categories-form">
              <CategoryFields
                name={editName} setName={setEditName}
                icon={editIcon} setIcon={setEditIcon}
                color={editColor} setColor={setEditColor}
                applicability={editApplicability} setApplicability={setEditApplicability}
              />
              <div className="form-actions-spaced">
                <Button variant="ghost" type="button" onClick={() => setEditTarget(null)} className="body-text">Cancel</Button>
                <Button type="submit" disabled={patchCategoryPending} className="categories-action-layout">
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
