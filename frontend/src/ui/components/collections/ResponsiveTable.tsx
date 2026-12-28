import type { ReactNode } from 'react'

interface Column {
  key: string
  label: string
  align?: 'start' | 'end'
  width?: 'actions'
}

export function ResponsiveTable({ columns, children }: { columns: Column[]; children: ReactNode }) {
  return (
    <div className="responsive-table-container">
      <table className="responsive-table" role="table">
        <thead className="responsive-table-header" role="rowgroup">
          <tr>
            {columns.map(column => (
              <th key={column.key} scope="col" data-align={column.align} data-column={column.width}>
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="responsive-table-body" role="rowgroup">{children}</tbody>
      </table>
    </div>
  )
}
