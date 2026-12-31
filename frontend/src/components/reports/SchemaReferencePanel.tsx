import { useSchemaReferencePanelController } from '../../features/reports/useSchemaReferencePanelController'
import { useState } from 'react'
import type { TableInfo } from '../../api/reports'
import type { SchemaReferencePanelModel } from '../../features/reports/useSchemaReferencePanelController'
import { Button } from '../../ui/atoms/Button'
import { Input } from '../../ui/atoms/Input'

export default function SchemaReferencePanel(props: Parameters<typeof useSchemaReferencePanelController>[0]) {
  const model = useSchemaReferencePanelController(props)

  return <SchemaReferencePanelContent {...model} />
}

function TableEntry({ table, onColumnClick }: { table: TableInfo; onColumnClick?: (col: string, tbl: string) => void }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <div className="table-entry-content">
      <Button variant="unstyled"
        className="table-entry-action"
        onClick={() => setExpanded((p) => !p)}
        aria-expanded={expanded}
      >
        <span className="table-entry-text">{table.name}</span>
        <span className="table-entry-caption">{expanded ? '▲' : '▼'}</span>
      </Button>
      {expanded && (
        <ul className="table-entry-list" aria-label={`Columns of ${table.name}`}>
          {table.columns.map((col) => (
            <li key={col.name}>
              <Button variant="unstyled"
                className="group schema-table-toggle"
                onClick={() => onColumnClick?.(col.name, table.name)}
                title={col.description}
              >
                <span className="table-entry-text-accent-interactive">{col.name}</span>
                <span className="table-entry-text-muted-truncated">{col.type}</span>
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function SchemaReferencePanelContent({
  search,
  setSearch,
  isLoading,
  filtered,
  onColumnClick,
}: SchemaReferencePanelModel) {

  return (
    <div className="schema-reference-panel-schema-reference-panel" aria-label="Schema reference panel">
      <div className="schema-reference-panel-content">
        <h3 className="schema-reference-panel-schema-reference">Schema Reference</h3>
        <Input variant="unstyled"
          type="text"
          placeholder="Search tables / columns…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="schema-reference-panel-search-schema"
          aria-label="Search schema"
        />
      </div>
      <div className="schema-reference-panel-row">
        {isLoading && (
          <p className="schema-reference-panel-caption">Loading schema…</p>
        )}
        {filtered.map((table) => (
          <TableEntry key={table.name} table={table} onColumnClick={onColumnClick} />
        ))}
      </div>
    </div>
  )
}
