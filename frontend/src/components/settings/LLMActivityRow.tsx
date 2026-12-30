import { useState } from 'react'
import type { LLMActivityLog } from '../../api/settings'
import { Button } from '../../ui/atoms/Button'

function SummaryCell({ log }: { log: LLMActivityLog }) {
  const [expanded, setExpanded] = useState(false)
  const preview = JSON.stringify(log.payload_summary)
  return (
    <td className="summary-cell-cell">
      <Button variant="unstyled"
        className="summary-cell-toggle-payload-summary"
        onClick={() => setExpanded((e) => !e)}
        aria-expanded={expanded}
        aria-label="Toggle payload summary"
      >
        {expanded ? '▲ hide' : '▼ show'}
      </Button>
      {expanded && (
        <pre className="summary-cell-caption">
          {JSON.stringify(log.payload_summary, null, 2)}
        </pre>
      )}
      {!expanded && (
        <span className="summary-cell-caption-muted-small-truncated">{preview}</span>
      )}
    </td>
  )
}

function StatusBadge({ succeeded }: { succeeded: boolean }) {
  return (
    <span
      className={`status-label ${succeeded ? "status-badge-text-active" : "status-badge-text-inactive"}`}
      aria-label={succeeded ? 'success' : 'failed'}
    >
      {succeeded ? 'ok' : 'failed'}
    </span>
  )
}

export function LLMActivityRow({ log }: { log: LLMActivityLog }) {
  return (
    <tr className="settings-llmactivity-row-surface-interactive">
      <td className="settings-llmactivity-cell">
        {new Date(log.created_at).toLocaleString('en-IN')}
      </td>
      <td className="settings-llmactivity-cell-accent-small">{log.operation}</td>
      <td className="settings-llmactivity-cell-layout">{log.backend}</td>
      <td className="settings-llmactivity-cell-layout">{log.model}</td>
      <td className="settings-llmactivity-cell-layout">{log.duration_ms} ms</td>
      <td className="settings-llmactivity-status-cell">
        <StatusBadge succeeded={log.succeeded} />
      </td>
      <SummaryCell log={log} />
    </tr>
  )
}
