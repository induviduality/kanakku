export interface WidgetRendererProps {
  vizType: 'bar' | 'line' | 'pie' | 'kpi' | 'table'
  vizConfig: Record<string, unknown> | null
  data: Record<string, unknown>[]
  columns: string[]
}

export function getWidgetRendererModel({ vizType, vizConfig, data, columns }: WidgetRendererProps) {
  const xKey = (vizConfig?.x_key as string) ?? columns[0] ?? ''
  const yKey = (vizConfig?.y_key as string) ?? columns[1] ?? ''
  const nameKey = (vizConfig?.name_key as string) ?? columns[0] ?? ''
  const valueKey = (vizConfig?.value_key as string) ?? columns[1] ?? ''

  const kpiKey = (vizConfig?.value_key as string) ?? ''
  const kpiLabel = (vizConfig?.label as string) ?? kpiKey
  const kpiValue = data[0]?.[kpiKey] ?? '—'
  return { vizType, data, columns, xKey, yKey, nameKey, valueKey, kpiLabel, kpiValue }
}

export type WidgetRendererModel = ReturnType<typeof getWidgetRendererModel>
