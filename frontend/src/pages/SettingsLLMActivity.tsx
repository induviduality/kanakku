import { LLMActivityRow } from '../components/settings/LLMActivityRow'
import { useSettingsLLMActivityPageController } from '../features/settings/useSettingsLLMActivityPageController'
import type { SettingsLLMActivityPageModel } from '../features/settings/useSettingsLLMActivityPageController'
import { Select } from '../ui/atoms/Select'
import { FormField } from '../ui/molecules/FormField'
import { CollectionPage } from '../ui/templates/CollectionPage'

export default function SettingsLLMActivity() {
  const model = useSettingsLLMActivityPageController()

  return <SettingsLLMActivityPageContent {...model} />
}

function SettingsLLMActivityPageContent({
  operation,
  setOperation,
  OPERATIONS,
  backend,
  setBackend,
  BACKENDS,
  isLoading,
  isError,
  logs,
}: SettingsLLMActivityPageModel) {

  return (
    <CollectionPage
      className="settings-llmactivity-content"
      header={
        <>
          <h1 className="settings-llmactivity-llm-activity">LLM Activity</h1>
          <p className="settings-llmactivity-text">All local LLM calls recorded for transparency.</p>
        </>
      }
    >

      {/* Filters */}
      <div className="settings-llmactivity-row">
        <FormField label="Operation" htmlFor="op-filter" labelVariant="compact">
          <Select variant="unstyled"
            id="op-filter"
            value={operation}
            onChange={(e) => setOperation(e.target.value)}
            className="settings-llmactivity-op-filter"
          >
            {OPERATIONS.map((op) => (
              <option key={op} value={op}>{op || 'All'}</option>
            ))}
          </Select>
        </FormField>
        <FormField label="Backend" htmlFor="be-filter" labelVariant="compact">
          <Select variant="unstyled"
            id="be-filter"
            value={backend}
            onChange={(e) => setBackend(e.target.value)}
            className="settings-llmactivity-op-filter"
          >
            {BACKENDS.map((be) => (
              <option key={be} value={be}>{be || 'All'}</option>
            ))}
          </Select>
        </FormField>
      </div>

      {isLoading && <p className="muted-text">Loading…</p>}
      {isError && <p role="alert" className="settings-llmactivity-text-danger">Failed to load LLM activity.</p>}

      {!isLoading && !isError && (
        <>
          {(!logs || logs.length === 0) ? (
            <p className="settings-llmactivity-text-muted-center">No LLM calls recorded yet.</p>
          ) : (
            <div className="settings-llmactivity-panel">
              <table className="settings-llmactivity-table">
                <thead className="settings-llmactivity-table-header">
                  <tr>
                    <th className="settings-llmactivity-column-heading">Timestamp</th>
                    <th className="settings-llmactivity-column-heading">Operation</th>
                    <th className="settings-llmactivity-column-heading">Backend</th>
                    <th className="settings-llmactivity-column-heading">Model</th>
                    <th className="settings-llmactivity-column-heading">Duration</th>
                    <th className="settings-llmactivity-column-heading">Status</th>
                    <th className="settings-llmactivity-column-heading">Payload</th>
                  </tr>
                </thead>
                <tbody className="settings-llmactivity-table-body">
                  {logs.map(log => (
                    <LLMActivityRow key={log.id} log={log} />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </CollectionPage>
  )
}
