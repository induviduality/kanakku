import { Button } from '../../ui/atoms/Button'
import type { Widget } from '../../api/reports'
import WidgetRenderer from '../../components/reports/WidgetRenderer'

export interface WidgetWithData extends Widget {
  queryData?: { columns: string[]; rows: Record<string, unknown>[] }
  queryError?: string
}

export function WidgetCard({
  widget,
  onEdit,
  onDelete,
}: {
  widget: WidgetWithData
  onEdit: () => void
  onDelete: () => void
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col h-full overflow-hidden">
      <div className="flex items-center justify-between px-3 py-2 border-b border-gray-100">
        <span className="text-sm font-medium text-gray-800 truncate">{widget.title}</span>
        <div className="flex gap-1 ml-2">
          <Button variant="unstyled"
            onClick={onEdit}
            className="text-xs text-gray-400 hover:text-indigo-600 px-1"
            aria-label={`Edit widget ${widget.title}`}
          >
            ✎
          </Button>
          <Button variant="unstyled"
            onClick={onDelete}
            className="text-xs text-gray-400 hover:text-red-500 px-1"
            aria-label={`Delete widget ${widget.title}`}
          >
            ✕
          </Button>
        </div>
      </div>
      <div className="flex-1 p-2">
        {widget.queryError ? (
          <p className="text-xs text-red-500 p-2">{widget.queryError}</p>
        ) : widget.queryData ? (
          <WidgetRenderer
            vizType={widget.viz_type}
            vizConfig={widget.viz_config}
            data={widget.queryData.rows}
            columns={widget.queryData.columns}
          />
        ) : (
          <div className="h-full flex items-center justify-center text-xs text-gray-400">
            Loading…
          </div>
        )}
      </div>
    </div>
  )
}
