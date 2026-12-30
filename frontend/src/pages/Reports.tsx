import { useReportsPageController } from '../features/reports/useReportsPageController'
import ConfirmDialog from '../ui/components/overlays/ConfirmDialog'
import { DashboardCard } from '../components/reports/DashboardCard'
import type { ReportsPageModel } from '../features/reports/useReportsPageController'
import { Button } from '../ui/atoms/Button'
import { Input } from '../ui/atoms/Input'
import { CollectionPage } from '../ui/templates/CollectionPage'

export default function Reports() {
  const model = useReportsPageController()

  return <ReportsPageContent {...model} />
}

function ReportsPageContent({
  confirmDelete,
  setShowCreate,
  showCreate,
  newName,
  setNewName,
  newDesc,
  setNewDesc,
  handleCreate,
  createDashboardPending,
  isLoading,
  dashboards,
  setDeleteTarget,
  deleteTarget,
}: ReportsPageModel) {

  return (
    <CollectionPage
      as="div"
      className="reports-stack"
      header={
        <div className="content-heading-row">
          <div>
            <h1 className="section-heading-compact">Reports</h1>
            <p className="reports-text">Custom dashboards with SQL-powered widgets</p>
          </div>
          <Button variant="unstyled"
            onClick={() => setShowCreate(true)}
            className="reports-create-new-dashboard"
            aria-label="Create new dashboard"
          >
            + New Dashboard
          </Button>
        </div>
      }
    >

      {showCreate && (
        <div className="reports-create-dashboard-form" role="form" aria-label="Create dashboard form">
          <h2 className="reports-new-dashboard">New Dashboard</h2>
          <Input variant="unstyled"
            type="text"
            placeholder="Dashboard name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="reports-dashboard-name"
            aria-label="Dashboard name"
          />
          <Input variant="unstyled"
            type="text"
            placeholder="Description (optional)"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            className="reports-dashboard-name"
            aria-label="Dashboard description"
          />
          <div className="reports-row">
            <Button variant="unstyled" onClick={() => setShowCreate(false)} className="reports-cancel">
              Cancel
            </Button>
            <Button variant="unstyled"
              onClick={handleCreate}
              disabled={!newName.trim() || createDashboardPending}
              className="reports-create"
            >
              Create
            </Button>
          </div>
        </div>
      )}

      {isLoading && (
        <div className="two-column-grid">
          {[0, 1].map((i) => (
            <div key={i} className="reports-loading" />
          ))}
        </div>
      )}

      {!isLoading && (!dashboards || dashboards.length === 0) && (
        <div className="reports-text-muted-center">
          <p className="reports-title">No dashboards yet</p>
          <p className="reports-text-layout">Create your first dashboard to start building reports.</p>
        </div>
      )}

      {dashboards && dashboards.length > 0 && (
        <div className="two-column-grid">
          {dashboards.map((d) => (
            <DashboardCard key={d.id} dashboard={d} onDelete={() => setDeleteTarget(d)} />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete dashboard"
        description={`Delete "${deleteTarget?.name}"? This cannot be undone.`}
        confirmLabel="Delete"
        isDestructive
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </CollectionPage>
  )
}
