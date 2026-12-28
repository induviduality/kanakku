import { ChevronDown } from 'lucide-react'
import { Button } from '../../../ui/atoms/Button'
import { Input } from '../../../ui/atoms/Input'
import type { MultiSelectModel } from '../../../ui/components/collections/useMultiSelectController'

export function ClassicMultiSelect({
  ref,
  setOpen,
  selected,
  buttonLabel,
  open,
  options,
  toggle,
}: MultiSelectModel) {
  return (
    <div ref={ref} className="relative">
      <Button variant="unstyled"
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`w-full flex items-center justify-between rounded border px-2 py-1.5 text-sm text-left ${selected.length > 0 ? 'border-indigo-400 bg-indigo-50 text-indigo-700' : 'border-gray-300 text-gray-700 bg-white'}`}
      >
        <span className="truncate">{buttonLabel}</span>
        <ChevronDown className="w-3.5 h-3.5 ml-1 flex-shrink-0" />
      </Button>
      {open && (
        <div className="absolute z-20 mt-1 w-full min-w-[180px] bg-white border border-gray-200 rounded-md shadow-lg max-h-48 overflow-y-auto">
          {options.length === 0 ? (
            <p className="px-3 py-2 text-sm text-gray-400">No options</p>
          ) : (
            options.map((opt) => (
              <label key={opt.id} className="flex items-center gap-2 px-3 py-1.5 hover:bg-gray-50 cursor-pointer text-sm select-none">
                <Input variant="unstyled"
                  type="checkbox"
                  checked={selected.includes(opt.id)}
                  onChange={() => toggle(opt.id)}
                  className="rounded"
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
