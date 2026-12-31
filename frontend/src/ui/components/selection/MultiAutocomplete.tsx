import { useMultiAutocompleteController } from './useMultiAutocompleteController'
import { Button } from '../../atoms/Button'
import { Input } from '../../atoms/Input'
import type { MultiAutocompleteModel } from './useMultiAutocompleteController'

export default function MultiAutocomplete(props: Parameters<typeof useMultiAutocompleteController>[0]) {
  const model = useMultiAutocompleteController(props)

  return <MultiAutocompleteContent {...model} />
}

function MultiAutocompleteContent({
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
}: MultiAutocompleteModel) {
  return (
    <div ref={containerRef} className="autocomplete">
      <div
        className="autocomplete-multi-control"
        onClick={() => { setOpen(true); inputRef.current?.focus() }}
      >
        {selectedOptions.map((opt) => (
          <span
            key={opt.id}
            className="autocomplete-chip"
          >
            {opt.label}
            <Button variant="unstyled"
              type="button"
              disabled={disabled}
              onClick={(e) => { e.stopPropagation(); remove(opt.id) }}
              className="autocomplete-chip-remove"
              aria-label={`Remove ${opt.label}`}
            >
              ×
            </Button>
          </span>
        ))}
        <Input variant="unstyled"
          ref={inputRef}
          id={id}
          type="text"
          value={query}
          disabled={disabled}
          placeholder={value.length === 0 ? placeholder : ''}
          onFocus={() => setOpen(true)}
          onChange={(e) => { setQuery(e.target.value); setOpen(true) }}
          onKeyDown={(e) => {
            if (e.key === 'Backspace' && !query && value.length > 0) {
              remove(value[value.length - 1])
            }
          }}
          className="autocomplete-search"
          role="combobox"
          aria-expanded={open}
          aria-autocomplete="list"
        />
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
              aria-selected={false}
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
