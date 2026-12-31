import 'react-grid-layout/css/styles.css'
import 'react-resizable/css/styles.css'
import { useReportDashboardPageController } from '../features/reports/useReportDashboardPageController'
import type { ComponentType, ReactNode } from 'react'
import GridLayout from 'react-grid-layout'
import ConfirmDialog from '../ui/components/overlays/ConfirmDialog'
import { WidgetEditorView } from '../components/reports/WidgetEditor'
import { WidgetCard } from '../components/reports/ReportWidget'
import type { WidgetWithData } from '../components/reports/ReportWidget'
import type { ReportDashboardPageModel } from '../features/reports/useReportDashboardPageController'
import { Button } from '../ui/atoms/Button'
import { CollectionPage } from '../ui/templates/CollectionPage'

export default function ReportDashboard() {
  const model = useReportDashboardPageController()

  return <ReportDashboardPageContent {...model} />
}

interface ReportGridLayoutProps {
  className: string
  layout: ReportDashboardPageModel['layout']
  cols: number
  rowHeight: number
  width: number
  onLayoutChange: ReportDashboardPageModel['saveWidgetLayout']
  children: ReactNode
}

// Preserve the grid's existing legacy layout prop contract.
const ReportGridLayout = GridLayout as unknown as ComponentType<ReportGridLayoutProps>

function ReportDashboardPageContent({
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
}: ReportDashboardPageModel) {

  return (
    <CollectionPage
      as="div"
      className="report-dashboard-stack"
      header={
        <div className="content-heading-row">
          <div>
            <h1 className="section-heading-compact">{dashboard?.name ?? '…'}</h1>
            {dashboard?.description && (
              <p className="secondary-text">{dashboard.description}</p>
            )}
          </div>
          <Button variant="unstyled"
            onClick={() => openEditor()}
            className="report-dashboard-add-widget"
            aria-label="Add widget"
          >
            + Add Widget
          </Button>
        </div>
      }
    >

      {isLoading && (
        <div className="report-dashboard-grid">
          {[0, 1].map((i) => <div key={i} className="report-dashboard-loading" />)}
        </div>
      )}

      {!isLoading && widgets && widgets.length === 0 && (
        <div className="report-dashboard-text">
          <p className="report-dashboard-text-layout">No widgets yet</p>
          <p className="report-dashboard-empty-description">Add a widget to start visualizing your data.</p>
        </div>
      )}

      {widgets && widgets.length > 0 && (
        <div className="report-dashboard-scroll-area">
          <ReportGridLayout
            className="layout"
            layout={layout}
            cols={12}
            rowHeight={60}
            width={1200}
            onLayoutChange={saveWidgetLayout}
          >
            {widgets.map((widget) => {
              const wd = widgetData[widget.id]
              const withData: WidgetWithData = {
                ...widget,
                queryData: wd && 'columns' in wd ? wd : undefined,
                queryError: wd && 'error' in wd ? wd.error : undefined,
              }
              return (
                <div key={widget.id}>
                  <WidgetCard
                    widget={withData}
                    onEdit={() => openEditor(widget)}
                    onDelete={() => setDeleteTarget(widget)}
                  />
                </div>
              )
            })}
          </ReportGridLayout>
        </div>
      )}

      {(showCreate || editingWidget) && (
        <WidgetEditorView model={editor} />
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete widget"
        description={`Delete "${deleteTarget?.title}"? This cannot be undone.`}
        confirmLabel="Delete"
        isDestructive
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </CollectionPage>
  )
}
