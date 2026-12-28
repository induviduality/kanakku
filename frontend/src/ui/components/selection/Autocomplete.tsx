import { useAutocompleteController } from './useAutocompleteController'
import { Button } from '../../atoms/Button'
import { Input } from '../../atoms/Input'
import type { AutocompleteModel } from './useAutocompleteController'

export default function Autocomplete(props: Parameters<typeof useAutocompleteController>[0]) {
  const model = useAutocompleteController(props)

  return <AutocompleteContent {...model} />
}

export type { AutocompleteOption } from './useAutocompleteController'

function AutocompleteContent({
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
}: AutocompleteModel) {
  return (
    <div ref={containerRef} className="autocomplete">
      <div className="autocomplete-control">
        <Input
          id={id}
          type="text"
          value={query}
          disabled={disabled}
          placeholder={placeholder}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value)
            setOpen(true)
            if (!e.target.value) onChange(null)
          }}
          role="combobox"
          aria-expanded={open}
          aria-autocomplete="list"
        />
        {value && (
          <Button variant="unstyled"
            type="button"
            onClick={clear}
            className="autocomplete-clear"
            aria-label="Clear"
          >
            ×
          </Button>
        )}
      </div>

      {open && (filtered.length > 0 || showCreate) && (
        <ul
          role="listbox"
          className="autocomplete-options"
        >
          {filtered.map((opt) => (
            <li
              key={opt.id}
              role="option"
              aria-selected={opt.id === value}
              onClick={() => select(opt)}
              className="autocomplete-option"
            >
              {opt.label}
            </li>
          ))}
          {showCreate && (
            <li
              role="option"
              aria-selected={false}
              onClick={handleCreate}
              className="autocomplete-create"
            >
              {creating ? 'Creating…' : `Create "${query.trim()}"`}
            </li>
          )}
        </ul>
      )}
    </div>
  )
}
