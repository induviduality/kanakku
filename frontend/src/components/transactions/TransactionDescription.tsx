import type { MouseEvent } from 'react'
import { Input } from '../../ui/atoms/Input'
import { Badge } from '../../ui/atoms/Badge'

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
}

export type TransactionDescriptionProps = Props

export function TransactionDescription({ description, isSplit, isSplitShare, editing, value, onChange, onSave, onCancel, onStart }: TransactionDescriptionProps) {
  if (editing) {
    return (
      <Input variant="unstyled"
        autoFocus
        value={value}
        onChange={e => onChange(e.target.value)}
        onBlur={onSave}
        onClick={e => e.stopPropagation()}
        onKeyDown={e => {
          if (e.key === 'Enter') { e.preventDefault(); onSave() }
          if (e.key === 'Escape') onCancel()
        }}
        className="inline-edit"
      />
    )
  }

  return (
    <div className="transaction-description">
      <span className="transaction-description-text" onDoubleClick={onStart} title="Double-click to edit">
        {description ?? '—'}
      </span>
      {isSplit && <Badge tone="accent" size="small">Split</Badge>}
      {isSplitShare && <Badge tone="positive" size="small">Split Share</Badge>}
    </div>
  )
}
