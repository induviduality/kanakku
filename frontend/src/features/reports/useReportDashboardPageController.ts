import { useWidgetEditorController } from './useWidgetEditorController'
import { useParams } from '@tanstack/react-router'
import { useEffect,useRef,useState } from 'react'
import type { Widget } from '../../api/reports'
import {
useCreateWidget,
useDeleteWidget,
useGetDashboard,
useGetWidgets,
useRunQuery,
useUpdateWidget,
} from '../../api/reports'
import { apiPatch } from '../../lib/api-client'
import { useToast } from '../../lib/toast'

export function useReportDashboardPageController() {
  const { dashboardId } = useParams({ strict: false }) as { dashboardId: string }
  const { data: dashboard } = useGetDashboard(dashboardId)
  const { data: widgets, isLoading } = useGetWidgets(dashboardId)
  const createWidget = useCreateWidget(dashboardId)
  const deleteWidget = useDeleteWidget(dashboardId)
  const runQuery = useRunQuery()
  const { toast } = useToast()

  const [editingWidget, setEditingWidget] = useState<Widget | null>(null)
  const [showCreate, setShowCreate] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Widget | null>(null)
  const [widgetData, setWidgetData] = useState<Record<string, { columns: string[]; rows: Record<string, unknown>[] } | { error: string }>>({})
  const loadingRef = useRef(new Set<string>())

  async function loadWidgetData(widget: Widget) {
    if (loadingRef.current.has(widget.id)) return
    loadingRef.current.add(widget.id)
    try {
      const result = await runQuery.mutateAsync({ sql: widget.query })
      setWidgetData((prev) => ({
        ...prev,
        [widget.id]: { columns: result.columns, rows: result.rows },
      }))
    } catch {
      setWidgetData((prev) => ({ ...prev, [widget.id]: { error: 'Failed to load' } }))
    }
  }

  useEffect(() => {
    if (widgets) {
      widgets.forEach((widget) => {
        if (!widgetData[widget.id]) {
          loadWidgetData(widget)
        }
      })
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [widgets])

  const updateWidget = useUpdateWidget(dashboardId, editingWidget?.id ?? 'noop')

  async function handleSaveWidget(data: Omit<Widget, 'id' | 'dashboard_id' | 'created_at' | 'updated_at'>) {
    try {
      if (editingWidget) {
        await updateWidget.mutateAsync(data)
        toast('Widget updated.')
      } else {
        await createWidget.mutateAsync(data)
        toast('Widget created.')
      }
      setEditingWidget(null)
      setShowCreate(false)
    } catch {
      toast(editingWidget ? 'Failed to update widget. Please try again.' : 'Failed to create widget. Please try again.', 'error')
    }
  }

  function closeEditor() {
    setShowCreate(false)
    setEditingWidget(null)
  }

  const editor = useWidgetEditorController({
    initial: editingWidget ?? undefined,
    onSave: handleSaveWidget,
    onCancel: closeEditor,
  })

  function openEditor(widget?: Widget) {
    editor.resetDraft(widget)
    setEditingWidget(widget ?? null)
    setShowCreate(true)
  }

  const layout = (widgets ?? []).map((w) => ({
    i: w.id,
    x: w.position?.x ?? 0,
    y: w.position?.y ?? 0,
    w: w.position?.w ?? 6,
    h: w.position?.h ?? 4,
  }))
  function confirmDelete() {
    if (!deleteTarget) return
    deleteWidget.mutate(deleteTarget.id, {
      onSuccess: () => { setDeleteTarget(null); toast('Widget deleted.') },
      onError: () => toast('Failed to delete widget. Please try again.', 'error'),
    })
  }

  function saveWidgetLayout(newLayout: { i: string; x: number; y: number; w: number; h: number }[]) {
    newLayout.forEach(item => {
      apiPatch(
        `/reports/dashboards/${dashboardId}/widgets/${item.i}`,
        { position: { x: item.x, y: item.y, w: item.w, h: item.h } },
      ).catch(() => toast('Failed to save widget layout. Please try again.', 'error'))
    })
  }

  return {
    saveWidgetLayout,
    confirmDelete,
    dashboard,
    openEditor,
    editor,
    isLoading,
    widgets,
    layout,
    widgetData,
    setDeleteTarget,
    showCreate,
    editingWidget,
    deleteTarget,
  }
}

export type ReportDashboardPageModel = ReturnType<typeof useReportDashboardPageController>
