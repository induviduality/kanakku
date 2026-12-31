import { useEffect,useRef,useState } from 'react';

export function useMultiSelectController({
  label,
  options,
  selected,
  onChange,
}: {
  label: string
  options: { id: string; name: string }[]
  selected: string[]
  onChange: (ids: string[]) => void
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    if (open) document.addEventListener('mousedown', onOutside)
    return () => document.removeEventListener('mousedown', onOutside)
  }, [open])

  function toggle(id: string) {
    onChange(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id])
  }

  const buttonLabel =
    selected.length === 0
      ? `All ${label}`
      : selected.length === 1
        ? (options.find((o) => o.id === selected[0])?.name ?? '1 selected')
        : `${selected.length} ${label}`
  return {
    ref,
    setOpen,
    selected,
    buttonLabel,
    open,
    options,
    toggle,
  }
}

export type MultiSelectModel = ReturnType<typeof useMultiSelectController>
