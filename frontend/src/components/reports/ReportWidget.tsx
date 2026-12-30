import type { Widget } from '../../api/reports'
import WidgetRenderer from './WidgetRenderer'
import { Button } from '../../ui/atoms/Button'

export interface WidgetWithData extends Widget {
  queryData?: { columns: string[]; rows: Record<string, unknown>[] }
  queryError?: string
}

export type WidgetCardProps = {
  widget: WidgetWithData
  onEdit: () => void
  onDelete: () => void
}

export function WidgetCard({
  widget,
  onEdit,
  onDelete,
}: WidgetCardProps) {
  return (
    <div className="widget-card-row">
      <div className="widget-card-heading-row">
        <span className="widget-card-text">{widget.title}</span>
        <div className="widget-card-row-compact">
          <Button variant="unstyled"
            onClick={onEdit}
            className="widget-card-action"
            aria-label={`Edit widget ${widget.title}`}
          >
            ✎
          </Button>
          <Button variant="unstyled"
            onClick={onDelete}
            className="widget-card-delete"
            aria-label={`Delete widget ${widget.title}`}
          >
            ✕
          </Button>
        </div>
      </div>
      <div className="widget-card-row-layout">
        {widget.queryError ? (
          <p className="widget-card-caption">{widget.queryError}</p>
        ) : widget.queryData ? (
          <WidgetRenderer
            vizType={widget.viz_type}
            vizConfig={widget.viz_config}
            data={widget.queryData.rows}
            columns={widget.queryData.columns}
          />
        ) : (
          <div className="widget-card-row-muted-centered-small">
            Loading…
          </div>
        )}
      </div>
    </div>
  )
}
