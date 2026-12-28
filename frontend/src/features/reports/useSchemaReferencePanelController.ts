import { useState } from 'react'
import { useGetSchema } from '../../api/reports'

interface SchemaReferencePanelProps {
  onColumnClick?: (column: string, table: string) => void
}

export function useSchemaReferencePanelController({ onColumnClick }: SchemaReferencePanelProps) {
  const { data, isLoading } = useGetSchema()
  const [search, setSearch] = useState('')

  const filtered = (data?.tables ?? []).filter(
    (t) =>
      t.name.includes(search.toLowerCase()) ||
      t.columns.some((c) => c.name.includes(search.toLowerCase())),
  )
  return {
    search,
    setSearch,
    isLoading,
    filtered,
    onColumnClick,
  }
}

export type SchemaReferencePanelModel = ReturnType<typeof useSchemaReferencePanelController>
