import { sql } from '@codemirror/lang-sql'
import CodeMirror from '@uiw/react-codemirror'
import { Button } from '../../ui/atoms/Button'

export interface QueryEditorProps {
  value: string
  onChange: (value: string) => void
  onRun?: () => void
  disabled?: boolean
}

export default function QueryEditor({ value, onChange, onRun, disabled }: QueryEditorProps) {
  return (
    <div className="query-editor-row">
      <div className="query-editor-sql-editor" aria-label="SQL editor">
        <CodeMirror
          value={value}
          extensions={[sql()]}
          onChange={onChange}
          basicSetup={{ lineNumbers: true, foldGutter: false }}
          className="query-editor-content"
          editable={!disabled}
        />
      </div>
      {onRun && (
        <div className="query-editor-row-end">
          <Button variant="unstyled"
            onClick={onRun}
            disabled={disabled || !value.trim()}
            className="query-editor-run-query"
            aria-label="Run query"
          >
            Run Query
          </Button>
        </div>
      )}
    </div>
  )
}
