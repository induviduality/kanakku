import { TagItem } from '../components/tags/TagItem'
import { Card } from '../ui/components/Card'
import { useTagsPageController } from '../features/tags/useTagsPageController'
import ConfirmDialog from '../ui/components/overlays/ConfirmDialog'
import { TagFields } from '../components/tags/TagFields'
import type { TagsPageModel } from '../features/tags/useTagsPageController'
import { Button } from '../ui/atoms/Button'
import { CollectionHeader } from '../ui/templates/CollectionHeader'
import { CollectionPage } from '../ui/templates/CollectionPage'

export default function Tags() {
  const model = useTagsPageController()

  return <TagsPageContent {...model} />
}

function TagsPageContent({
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
  createTagPending,
  editTarget,
  setEditTarget,
  handleEdit,
  editName,
  setEditName,
  editColor,
  setEditColor,
  patchTagPending,
  deleteTarget,
}: TagsPageModel) {

  return (
    <CollectionPage
      className="collection-page-responsive"
      header={
        <CollectionHeader
          title="Tags"
          variant="compact"
          actions={
            <Button onClick={() => setCreateOpen(true)} className="body-text">
              + Add tag
            </Button>
          }
        />
      }
    >

      {isLoading ? (
        <div className="tags-row">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="tags-loading" />
          ))}
        </div>
      ) : active.length === 0 ? (
        <Card className="tags-text" variant="interactive">
          <p className="tags-text-muted">No tags yet.</p>
          <Button onClick={() => setCreateOpen(true)} className="body-text">
            Create your first tag
          </Button>
        </Card>
      ) : (
        <div className="tags-row-layout">
          {active.map(t => (
            <TagItem key={t.id} t={t} onEdit={() => openEdit(t)} onDelete={() => setDeleteTarget(t)} />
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
          <div className="tags-panel">
            <div className="section-header-bordered">
              <h2 className="tags-add-tag">Add tag</h2>
            </div>
            <form onSubmit={handleCreate} className="tags-form">
              <TagFields name={name} setName={setName} color={color} setColor={setColor} />
              <div className="form-actions-spaced">
                <Button type="button" onClick={closeCreate} variant="ghost" className="body-text">Cancel</Button>
                <Button type="submit" disabled={createTagPending} className="tags-action">
                  {createTagPending ? 'Adding…' : 'Add'}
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
          <div className="tags-panel">
            <div className="section-header-bordered">
              <h2 className="tags-add-tag">Edit tag</h2>
            </div>
            <form onSubmit={handleEdit} className="tags-form">
              <TagFields name={editName} setName={setEditName} color={editColor} setColor={setEditColor} />
              <div className="form-actions-spaced">
                <Button type="button" onClick={() => setEditTarget(null)} variant="ghost" className="body-text">Cancel</Button>
                <Button type="submit" disabled={patchTagPending} className="tags-action">
                  {patchTagPending ? 'Saving…' : 'Save'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete tag"
        description={`Delete "${deleteTarget?.name}"? This can be undone within 30 days.`}
        confirmLabel="Delete"
        isDestructive
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </CollectionPage>
  )
}
