import type { MouseEvent } from 'react'
import { Input } from '../../ui/atoms/Input'

interface Props {
  description: string | null
  isSplit: boolean
  isSplitShare: boolean
  editing: boolean
  value: string
  onChange: (value: string) => void
  onSave: () => void
  onCancel: () => void
  onStart: (event: MouseEvent) => void
  mobile?: boolean
}

export function TransactionDescription({ description, isSplit, isSplitShare, editing, value, onChange, onSave, onCancel, onStart, mobile = false }: Props) {
  if (editing) {
    return (
      <Input variant="unstyled"
        autoFocus
        value={value}
        onChange={e => onChange(e.target.value)}
        onBlur={onSave}
        onClick={mobile ? e => e.stopPropagation() : undefined}
        onKeyDown={e => {
          if (e.key === 'Enter') { e.preventDefault(); onSave() }
          if (e.key === 'Escape') onCancel()
        }}
        className="w-full rounded border border-indigo-400 px-2 py-0.5 text-sm font-medium focus:outline-none focus:ring-1 focus:ring-indigo-400"
      />
    )
  }

  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      <span className={`font-medium text-gray-900 ${mobile ? 'truncate ' : ''}cursor-text`} onDoubleClick={onStart} title="Double-click to edit">
        {description ?? '—'}
      </span>
      {isSplit && <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-accent/15 text-accent shrink-0">Split</span>}
      {isSplitShare && <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-positive/10 text-positive-dim shrink-0">Split Share</span>}
    </div>
  )
}
