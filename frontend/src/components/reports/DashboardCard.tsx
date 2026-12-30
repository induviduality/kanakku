import type { Dashboard } from '../../api/reports'
import { Link } from '@tanstack/react-router'
import { Button } from '../../ui/atoms/Button'

export type DashboardCardProps = { dashboard: Dashboard; onDelete: () => void }

export function DashboardCard({ dashboard, onDelete }: DashboardCardProps) {
  return (
    <div className="dashboard-card-row">
      <div className="dashboard-card-heading-row">
        <div>
          <h3 className="dashboard-card-heading">{dashboard.name}</h3>
          {dashboard.description && (
            <p className="dashboard-card-text">{dashboard.description}</p>
          )}
        </div>
        <Button variant="unstyled"
          onClick={onDelete}
          className="dashboard-card-action"
          aria-label={`Delete dashboard ${dashboard.name}`}
        >
          ✕
        </Button>
      </div>
      <Link
        to="/reports/$dashboardId"
        params={{ dashboardId: dashboard.id }}
        className="dashboard-card-open-dashboard"
      >
        Open dashboard →
      </Link>
    </div>
  )
}
