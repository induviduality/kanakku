import { useMultiSelectController } from './useMultiSelectController'
import { ChevronDown } from 'lucide-react'
import { Button } from '../../atoms/Button'
import { Input } from '../../atoms/Input'
import type { MultiSelectModel } from './useMultiSelectController'

export function MultiSelect(props: Parameters<typeof useMultiSelectController>[0]) {
  const model = useMultiSelectController(props)

  return <MultiSelectContent {...model} />
}

function MultiSelectContent({
  ref,
  setOpen,
  selected,
  buttonLabel,
  open,
  options,
  toggle,
}: MultiSelectModel) {
  return (
    <div ref={ref} className="multi-select">
      <Button variant="unstyled"
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="multi-select-trigger" data-active={selected.length > 0}
      >
        <span className="multi-select-label">{buttonLabel}</span>
        <ChevronDown className="multi-select-chevron" />
      </Button>
      {open && (
        <div className="multi-select-options">
          {options.length === 0 ? (
            <p className="multi-select-empty">No options</p>
          ) : (
            options.map((opt) => (
              <label key={opt.id} className="multi-select-option">
                <Input variant="unstyled"
                  type="checkbox"
                  checked={selected.includes(opt.id)}
                  onChange={() => toggle(opt.id)}
                  className="multi-select-checkbox"
                />
                {opt.name}
              </label>
            ))
          )}
        </div>
      )}
    </div>
  )
}
