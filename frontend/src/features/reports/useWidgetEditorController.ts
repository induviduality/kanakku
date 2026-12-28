import { useRef, useState } from 'react'
import type { Widget } from '../../api/reports'
import { useRunQuery } from '../../api/reports'

type VizType = 'bar' | 'line' | 'pie' | 'kpi' | 'table'

interface WidgetEditorProps {
  initial?: Partial<Widget>
  onSave: (data: Omit<Widget, 'id' | 'dashboard_id' | 'created_at' | 'updated_at'>) => void
  onCancel: () => void
}

const VIZ_TYPES: { value: VizType; label: string }[] = [
  { value: 'bar', label: 'Bar Chart' },
  { value: 'line', label: 'Line Chart' },
  { value: 'pie', label: 'Pie Chart' },
  { value: 'kpi', label: 'KPI' },
  { value: 'table', label: 'Table' },
]

export function useWidgetEditorController({ initial, onSave, onCancel }: WidgetEditorProps) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [query, setQuery] = useState(initial?.query ?? '')
  const [vizType, setVizType] = useState<VizType>((initial?.viz_type as VizType) ?? 'table')
  const [vizConfig, setVizConfig] = useState<string>(
    initial?.viz_config ? JSON.stringify(initial.viz_config, null, 2) : '{}',
  )
  const [showSchema, setShowSchema] = useState(false)
  const [previewData, setPreviewData] = useState<{ columns: string[]; rows: Record<string, unknown>[] } | null>(null)
  const [previewError, setPreviewError] = useState<string | null>(null)

  const runQuery = useRunQuery()
  const previewSession = useRef(0)

  function resetDraft(widget?: Partial<Widget>) {
    previewSession.current += 1
    runQuery.reset()
    setTitle(widget?.title ?? '')
    setQuery(widget?.query ?? '')
    setVizType((widget?.viz_type as VizType) ?? 'table')
    setVizConfig(widget?.viz_config ? JSON.stringify(widget.viz_config, null, 2) : '{}')
    setShowSchema(false)
    setPreviewData(null)
    setPreviewError(null)
  }

  function handleColumnClick(col: string, table: string) {
    setQuery((prev) => prev + (prev ? '\n' : '') + `${table}.${col}`)
  }

  async function handlePreview() {
    const session = previewSession.current
    setPreviewError(null)
    try {
      const result = await runQuery.mutateAsync({ sql: query })
      if (session === previewSession.current) setPreviewData({ columns: result.columns, rows: result.rows })
    } catch (err) {
      let msg = 'Query failed'
      if (err instanceof Response) {
        try {
          const body = await err.json()
          msg = body.detail ?? msg
        } catch { /* empty */ }
      }
      if (session === previewSession.current) setPreviewError(msg)
    }
  }

  function handleSave() {
    let parsedConfig: Record<string, unknown> = {}
    try {
      parsedConfig = JSON.parse(vizConfig)
    } catch { /* empty */ }
    onSave({
      title,
      query,
      viz_type: vizType,
      viz_config: parsedConfig,
      position: initial?.position ?? { x: 0, y: 0, w: 6, h: 4 },
    })
  }

  return {
    resetDraft,
    initial,
    onCancel,
    showSchema,
    handleColumnClick,
    title,
    setTitle,
    setShowSchema,
    setQuery,
    query,
    handlePreview,
    isPreviewing: runQuery.isPending,
    previewError,
    previewData,
    vizType,
    vizConfig,
    VIZ_TYPES,
    setVizType,
    setVizConfig,
    handleSave,
  }
}

export type WidgetEditorModel = ReturnType<typeof useWidgetEditorController>
