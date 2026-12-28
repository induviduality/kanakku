import { useEffect,useRef,useState } from 'react'

export interface AutocompleteOption {
  id: string
  label: string
}

interface AutocompleteProps {
  id?: string
  options: AutocompleteOption[]
  value: string | null
  onChange: (id: string | null) => void
  placeholder?: string
  onInlineCreate?: (name: string) => Promise<AutocompleteOption>
  disabled?: boolean
}

export function useAutocompleteController({
  id,
  options,
  value,
  onChange,
  placeholder = 'Search…',
  onInlineCreate,
  disabled,
}: AutocompleteProps) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [creating, setCreating] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const selected = options.find((o) => o.id === value) ?? null

  // Sync query when selected changes externally
  useEffect(() => {
    if (!open) setQuery(selected?.label ?? '')
  }, [selected, open])

  // Close on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
        setQuery(selected?.label ?? '')
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [selected])

  const filtered = options.filter((o) =>
    o.label.toLowerCase().includes(query.toLowerCase()),
  )

  const showCreate =
    onInlineCreate &&
    query.trim().length > 0 &&
    !filtered.some((o) => o.label.toLowerCase() === query.toLowerCase())

  async function handleCreate() {
    if (!onInlineCreate || !query.trim()) return
    setCreating(true)
    try {
      const created = await onInlineCreate(query.trim())
      onChange(created.id)
      setQuery(created.label)
      setOpen(false)
    } finally {
      setCreating(false)
    }
  }

  function select(opt: AutocompleteOption) {
    onChange(opt.id)
    setQuery(opt.label)
    setOpen(false)
  }

  function clear() {
    onChange(null)
    setQuery('')
  }
  return {
    containerRef,
    id,
    query,
    disabled,
    placeholder,
    setOpen,
    setQuery,
    onChange,
    open,
    value,
    clear,
    filtered,
    showCreate,
    select,
    handleCreate,
    creating,
  }
}

export type AutocompleteModel = ReturnType<typeof useAutocompleteController>
