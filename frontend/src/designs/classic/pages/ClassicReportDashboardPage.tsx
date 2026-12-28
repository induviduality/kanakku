import GridLayout from 'react-grid-layout'
import 'react-grid-layout/css/styles.css'
import 'react-resizable/css/styles.css'
import ConfirmDialog from '../../../components/ConfirmDialog'
import WidgetEditor from '../../../components/reports/WidgetEditor'
import { WidgetCard,type WidgetWithData } from '../../../features/reports/ReportWidget'
import type { ReportDashboardPageModel } from '../../../features/reports/useReportDashboardPageController'
import { Button } from '../../../ui/atoms/Button'
import { CollectionPage } from '../../../ui/templates/CollectionPage'

const GridLayoutAsAny = GridLayout as any

export function ClassicReportDashboardPage({
  saveWidgetLayout,
  confirmDelete,
  dashboard,
  setEditingWidget,
  setShowCreate,
  isLoading,
  widgets,
  layout,
  widgetData,
  setDeleteTarget,
  showCreate,
  editingWidget,
  handleSaveWidget,
  deleteTarget,
}: ReportDashboardPageModel) {

  return (
    <CollectionPage
      as="div"
      className="p-4 md:p-6 space-y-4"
      header={
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">{dashboard?.name ?? '…'}</h1>
            {dashboard?.description && (
              <p className="text-sm text-gray-500">{dashboard.description}</p>
            )}
          </div>
          <Button variant="unstyled"
            onClick={() => { setEditingWidget(null); setShowCreate(true) }}
            className="px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700"
            aria-label="Add widget"
          >
            + Add Widget
          </Button>
        </div>
      }
    >

      {isLoading && (
        <div className="grid grid-cols-2 gap-4">
          {[0, 1].map((i) => <div key={i} className="h-40 bg-gray-100 rounded-xl animate-pulse" />)}
        </div>
      )}

      {!isLoading && widgets && widgets.length === 0 && (
        <div className="text-center py-16 text-gray-500">
          <p className="font-medium">No widgets yet</p>
          <p className="text-sm mt-1">Add a widget to start visualizing your data.</p>
        </div>
      )}

      {widgets && widgets.length > 0 && (
        <div className="overflow-x-auto">
          <GridLayoutAsAny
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
                    onEdit={() => { setEditingWidget(widget); setShowCreate(true) }}
                    onDelete={() => setDeleteTarget(widget)}
                  />
                </div>
              )
            })}
          </GridLayoutAsAny>
        </div>
      )}

      {(showCreate || editingWidget) && (
        <WidgetEditor
          initial={editingWidget ?? undefined}
          onSave={handleSaveWidget}
          onCancel={() => { setShowCreate(false); setEditingWidget(null) }}
        />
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
