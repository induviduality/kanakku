import { PayeeDrawer } from '../components/drawers/PayeeDrawer'
import { usePayeesPageController } from '../features/payees/usePayeesPageController'
import { Eye, Pencil, Trash2 } from 'lucide-react'
import type { Payee } from '../api/payees'
import ConfirmDialog from '../ui/components/overlays/ConfirmDialog'
import DataTable from '../ui/components/collections/DataTable'
import type { Column } from '../ui/components/collections/DataTable'
import EntityModal from '../ui/components/overlays/EntityModal'
import { PayeeFields } from '../components/payees/PayeeFields'
import type { PayeesPageModel } from '../features/payees/usePayeesPageController'
import { Button } from '../ui/atoms/Button'
import { IconButton } from '../ui/atoms/IconButton'
import { Input } from '../ui/atoms/Input'
import { CollectionHeader } from '../ui/templates/CollectionHeader'
import { CollectionPage } from '../ui/templates/CollectionPage'

export default function Payees() {
  const model = usePayeesPageController()

  const { drawerPayee, setDrawerPayee } = model
  return (
    <>
      <PayeesPageContent {...model} />
      <PayeeDrawer payee={drawerPayee} onClose={() => setDrawerPayee(null)} />
    </>
  )
}

function PayeesPageContent({
  confirmDelete,
  setCreateOpen,
  search,
  setSearch,
  isLoading,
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
  createPayeePending,
  editTarget,
  setEditTarget,
  handleEdit,
  editName,
  editType,
  editNotes,
  setEditName,
  setEditType,
  setEditNotes,
  patchPayeePending,
  deleteTarget,
}: PayeesPageModel) {

  const columns: Column<Payee>[] = [
    { key: 'name', header: 'Name', render: (p) => p.name },
    { key: 'type', header: 'Type', render: (p) => p.type },
    { key: 'notes', header: 'Notes', render: (p) => p.notes ?? '—' },
    { key: 'status', header: 'Status', render: (p) => (p.is_active ? 'Active' : 'Inactive') },
  ]
  return (
    <CollectionPage
      className="payees-content"
      header={
        <CollectionHeader
          title="Payees"
          actions={
            <Button variant="unstyled"
              onClick={() => setCreateOpen(true)}
              className="form-submit-action"
            >
              Add payee
            </Button>
          }
        />
      }
    >

      <div className="section-spacing">
        <Input
          variant="unstyled"
          type="search"
          placeholder="Search payees…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="payees-search-payees"
          aria-label="Search payees"
        />
      </div>

      {isLoading ? (
        <p className="muted-text">Loading payees…</p>
      ) : (
        <DataTable
          columns={columns}
          rows={payees}
          keyField="id"
          emptyMessage="No payees found."
          actions={(p) => (
            <div className="compact-actions">
              <IconButton onClick={() => setDrawerPayee(p)} title="View">
                <Eye className="icon-standard" />
              </IconButton>
              <IconButton onClick={() => openEdit(p)} title="Edit">
                <Pencil className="icon-standard" />
              </IconButton>
              <IconButton onClick={() => setDeleteTarget(p)} tone="destructive" title="Delete">
                <Trash2 className="icon-standard" />
              </IconButton>
            </div>
          )}
        />
      )}

      <EntityModal open={createOpen} onClose={() => setCreateOpen(false)} title="Add payee">
        <form onSubmit={handleCreate} className="form-stack">
          <PayeeFields idPrefix="payee" name={name} type={type} notes={notes} setName={setName} setType={setType} setNotes={setNotes} />
          <div className="form-actions">
            <Button variant="unstyled" type="button" onClick={() => setCreateOpen(false)} className="secondary-text">Cancel</Button>
            <Button variant="unstyled"
              type="submit"
              disabled={createPayeePending}
              className="submit-action"
            >
              {createPayeePending ? 'Adding…' : 'Add'}
            </Button>
          </div>
        </form>
      </EntityModal>

      <EntityModal open={!!editTarget} onClose={() => setEditTarget(null)} title="Edit payee">
        <form onSubmit={handleEdit} className="form-stack">
          <PayeeFields idPrefix="edit-payee" name={editName} type={editType} notes={editNotes} setName={setEditName} setType={setEditType} setNotes={setEditNotes} />
          <div className="form-actions">
            <Button variant="unstyled" type="button" onClick={() => setEditTarget(null)} className="secondary-text">Cancel</Button>
            <Button variant="unstyled"
              type="submit"
              disabled={patchPayeePending}
              className="submit-action"
            >
              {patchPayeePending ? 'Saving…' : 'Save'}
            </Button>
          </div>
        </form>
      </EntityModal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete payee"
        description={`Delete "${deleteTarget?.name}"? This can be undone within 30 days.`}
        confirmLabel="Delete"
        isDestructive
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

    </CollectionPage>
  )
}
