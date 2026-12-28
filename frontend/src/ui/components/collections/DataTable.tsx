import type { ReactNode } from 'react'

export interface Column<T> {
  key: string
  header: string
  render: (row: T) => ReactNode
}

export interface DataTableProps<T> {
  columns: Column<T>[]
  rows: T[]
  keyField: keyof T
  actions?: (row: T) => ReactNode
  emptyMessage?: string
}

export default function DataTable<T>({
  columns,
  rows,
  keyField,
  actions,
  emptyMessage = 'No items found.',
}: DataTableProps<T>) {
  if (rows.length === 0) return <p className="data-table-empty">{emptyMessage}</p>

  return (
    <div className="data-table-container">
      <table className="data-table" role="table">
        <thead className="data-table-header" role="rowgroup">
          <tr>
            {columns.map(col => <th key={col.key} scope="col" className="data-table-heading">{col.header}</th>)}
            {actions && <th className="data-table-action-heading" />}
          </tr>
        </thead>
        <tbody className="data-table-body" role="rowgroup">
          {rows.map(row => (
            <tr key={String(row[keyField])} className="data-table-row" role="row">
              {columns.map(col => (
                <td key={col.key} className="data-table-cell" role="cell">
                  <span className="data-table-mobile-label">{col.header}</span>
                  <span className="data-table-value">{col.render(row)}</span>
                </td>
              ))}
              {actions && <td className="data-table-actions" role="cell">{actions(row)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
