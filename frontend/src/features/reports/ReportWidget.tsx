import type { Widget } from '../../api/reports'
import { ClassicWidgetCard } from '../../designs/classic/features/reports/ClassicReportWidget'
import { useDesign } from '../../designs/context'

export interface WidgetWithData extends Widget {
  queryData?: { columns: string[]; rows: Record<string, unknown>[] }
  queryError?: string
}

export type WidgetCardProps = {
  widget: WidgetWithData
  onEdit: () => void
  onDelete: () => void
}

export function WidgetCard(props: WidgetCardProps) {
  const { renderers } = useDesign()
  const View = renderers?.WidgetCard ?? ClassicWidgetCard
  return <View {...props} />
}
