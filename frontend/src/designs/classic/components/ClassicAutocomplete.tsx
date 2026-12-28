import { Button } from '../../../ui/atoms/Button'
import { Input } from '../../../ui/atoms/Input'
import type { AutocompleteModel } from '../../../ui/components/selection/useAutocompleteController'

export function ClassicAutocomplete({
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
    <div ref={containerRef} className="relative">
      <div className="flex">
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
            className="ml-1 text-fg-faint hover:text-fg-muted text-sm px-1"
            aria-label="Clear"
          >
            ×
          </Button>
        )}
      </div>

      {open && (filtered.length > 0 || showCreate) && (
        <ul
          role="listbox"
          className="absolute z-50 mt-1 w-full rounded-md border border-border-strong bg-surface-3 shadow max-h-48 overflow-auto"
        >
          {filtered.map((opt) => (
            <li
              key={opt.id}
              role="option"
              aria-selected={opt.id === value}
              onClick={() => select(opt)}
              className="cursor-pointer px-3 py-2 text-sm text-fg hover:bg-accent-subtle aria-selected:bg-accent-subtle"
            >
              {opt.label}
            </li>
          ))}
          {showCreate && (
            <li
              role="option"
              aria-selected={false}
              onClick={handleCreate}
              className="cursor-pointer px-3 py-2 text-sm text-accent hover:bg-accent-subtle border-t border-border"
            >
              {creating ? 'Creating…' : `Create "${query.trim()}"`}
            </li>
          )}
        </ul>
      )}
    </div>
  )
}
