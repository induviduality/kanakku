import type { ReactNode } from 'react'
import { ClassicDataTable } from '../../../designs/classic/components/ClassicDataTable'
import { useDesign } from '../../../designs/context'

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

export default function DataTable<T>(props: DataTableProps<T>) {
  const { renderers } = useDesign()
  const View = renderers?.DataTable ?? ClassicDataTable
  return <View {...props} />
}
