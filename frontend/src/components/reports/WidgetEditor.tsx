import type { WidgetEditorModel } from '../../features/reports/useWidgetEditorController'
import { useWidgetEditorController } from '../../features/reports/useWidgetEditorController'
import QueryEditor from './QueryEditor'
import SchemaReferencePanel from './SchemaReferencePanel'
import StarterQueryLibrary from './StarterQueryLibrary'
import WidgetRenderer from './WidgetRenderer'
import { Button } from '../../ui/atoms/Button'
import { Input } from '../../ui/atoms/Input'
import { Textarea } from '../../ui/atoms/Textarea'

export default function WidgetEditor(props: Parameters<typeof useWidgetEditorController>[0]) {
  const model = useWidgetEditorController(props)
  return <WidgetEditorView model={model} />
}

export function WidgetEditorView({ model }: { model: WidgetEditorModel }) {

  return <WidgetEditorContent {...model} />
}

function WidgetEditorContent({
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
  isPreviewing,
  previewError,
  previewData,
  vizType,
  vizConfig,
  VIZ_TYPES,
  setVizType,
  setVizConfig,
  handleSave,
}: WidgetEditorModel) {
  return (
    <div className="widget-editor-widget-editor" role="dialog" aria-modal="true" aria-label="Widget editor">
      <div className="widget-editor-row">
        <div className="widget-editor-heading-row">
          <h2 className="widget-editor-heading">
            {initial?.id ? 'Edit Widget' : 'New Widget'}
          </h2>
          <Button variant="unstyled" onClick={onCancel} className="widget-editor-action">✕</Button>
        </div>

        <div className="widget-editor-row-scroll">
          {/* Schema panel */}
          {showSchema && (
            <div className="widget-editor-scroll-area">
              <SchemaReferencePanel onColumnClick={handleColumnClick} />
            </div>
          )}

          <div className="widget-editor-row-scroll-spaced">
            {/* Title */}
            <div>
              <label className="field-label-small">Widget title</label>
              <Input variant="unstyled"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Spending by Category"
                className="widget-editor-widget-title"
                aria-label="Widget title"
              />
            </div>

            {/* Query */}
            <div>
              <div className="widget-editor-heading-row-centered">
                <label className="widget-editor-sql-query">SQL Query</label>
                <Button variant="unstyled"
                  className="widget-editor-action-accent-interactive-small"
                  onClick={() => setShowSchema((p) => !p)}
                >
                  {showSchema ? 'Hide schema' : 'Show schema'}
                </Button>
              </div>

              {/* Starter queries */}
              <details className="widget-editor-content">
                <summary className="widget-editor-caption">
                  Load starter query…
                </summary>
                <div className="widget-editor-panel">
                  <StarterQueryLibrary onSelect={setQuery} />
                </div>
              </details>

              <QueryEditor
                value={query}
                onChange={setQuery}
                onRun={handlePreview}
                disabled={isPreviewing}
              />
            </div>

            {/* Preview */}
            {previewError && (
              <p className="widget-editor-caption-danger-small">{previewError}</p>
            )}
            {previewData && (
              <div className="widget-editor-panel-bordered-surface">
                <WidgetRenderer
                  vizType={vizType}
                  vizConfig={vizConfig ? (() => { try { return JSON.parse(vizConfig) } catch { return {} } })() : {}}
                  data={previewData.rows}
                  columns={previewData.columns}
                />
              </div>
            )}

            {/* Viz type */}
            <div>
              <label className="field-label-small">Visualization type</label>
              <div className="widget-editor-visualization-type" role="radiogroup" aria-label="Visualization type">
                {VIZ_TYPES.map((vt) => (
                  <Button variant="unstyled"
                    key={vt.value}
                    role="radio"
                    aria-checked={vizType === vt.value}
                    onClick={() => setVizType(vt.value)}
                    className={`widget-editor-action-bordered ${vizType === vt.value ? "widget-editor-action-active" : "widget-editor-action-inactive"}`}
                  >
                    {vt.label}
                  </Button>
                ))}
              </div>
            </div>

            {/* Viz config */}
            {vizType !== 'table' && (
              <div>
                <label className="field-label-small">
                  Chart config (JSON)
                </label>
                <Textarea variant="unstyled"
                  value={vizConfig}
                  onChange={(e) => setVizConfig(e.target.value)}
                  rows={4}
                  className="widget-editor-visualization-config"
                  aria-label="Visualization config"
                  placeholder='{"x_key": "month", "y_key": "total"}'
                />
              </div>
            )}
          </div>
        </div>

        <div className="widget-editor-row-bordered-end">
          <Button variant="unstyled" onClick={onCancel} className="widget-editor-cancel">
            Cancel
          </Button>
          <Button variant="unstyled"
            onClick={handleSave}
            disabled={!title.trim() || !query.trim()}
            className="widget-editor-save-widget"
            aria-label="Save widget"
          >
            Save Widget
          </Button>
        </div>
      </div>
    </div>
  )
}
