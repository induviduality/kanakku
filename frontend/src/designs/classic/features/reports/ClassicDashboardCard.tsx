import { Link } from '@tanstack/react-router'
import { Button } from '../../../../ui/atoms/Button'

import type { DashboardCardProps } from '../../../../features/reports/DashboardCard'

export function ClassicDashboardCard({ dashboard, onDelete }: DashboardCardProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-semibold text-gray-900">{dashboard.name}</h3>
          {dashboard.description && (
            <p className="text-sm text-gray-500 mt-0.5">{dashboard.description}</p>
          )}
        </div>
        <Button variant="unstyled"
          onClick={onDelete}
          className="text-gray-400 hover:text-red-500 text-sm ml-2"
          aria-label={`Delete dashboard ${dashboard.name}`}
        >
          ✕
        </Button>
      </div>
      <Link
        to="/reports/$dashboardId"
        params={{ dashboardId: dashboard.id }}
        className="inline-flex items-center gap-1 text-sm text-indigo-600 hover:underline font-medium"
      >
        Open dashboard →
      </Link>
    </div>
  )
}
