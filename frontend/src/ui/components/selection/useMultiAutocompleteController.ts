import { useEffect,useRef,useState } from 'react'
import type { AutocompleteOption } from './Autocomplete'

interface MultiAutocompleteProps {
  id?: string
  options: AutocompleteOption[]
  value: string[]
  onChange: (ids: string[]) => void
  placeholder?: string
  onInlineCreate?: (name: string) => Promise<AutocompleteOption>
  disabled?: boolean
}

export function useMultiAutocompleteController({
  id,
  options,
  value,
  onChange,
  placeholder = 'Search…',
  onInlineCreate,
  disabled,
}: MultiAutocompleteProps) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [creating, setCreating] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
        setQuery('')
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const selectedOptions = value.map((id) => options.find((o) => o.id === id)).filter(Boolean) as AutocompleteOption[]

  const filtered = options.filter(
    (o) =>
      !value.includes(o.id) &&
      o.label.toLowerCase().includes(query.toLowerCase()),
  )

  const showCreate =
    !!onInlineCreate &&
    query.trim().length > 0 &&
    !options.some((o) => o.label.toLowerCase() === query.trim().toLowerCase())

  function remove(id: string) {
    onChange(value.filter((v) => v !== id))
  }

  function select(opt: AutocompleteOption) {
    onChange([...value, opt.id])
    setQuery('')
    inputRef.current?.focus()
  }

  async function handleCreate() {
    if (!onInlineCreate || !query.trim()) return
    setCreating(true)
    try {
      const created = await onInlineCreate(query.trim())
      onChange([...value, created.id])
      setQuery('')
      inputRef.current?.focus()
    } finally {
      setCreating(false)
    }
  }
  return {
    containerRef,
    setOpen,
    inputRef,
    selectedOptions,
    disabled,
    remove,
    id,
    query,
    value,
    placeholder,
    setQuery,
    open,
    filtered,
    showCreate,
    select,
    handleCreate,
    creating,
  }
}

export type MultiAutocompleteModel = ReturnType<typeof useMultiAutocompleteController>
