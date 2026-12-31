import { Pencil, Trash2 } from 'lucide-react'
import { IconButton } from '../../ui/atoms/IconButton'
import { ActionGroup } from '../../ui/molecules/ActionGroup'

export type TransactionActionsProps = { onEdit: () => void; onDelete: () => void }

export function TransactionActions({ onEdit, onDelete }: TransactionActionsProps) {
  return (
    <ActionGroup>
      <IconButton size="row" tone="accent" onClick={onEdit} title="Edit">
        <Pencil />
      </IconButton>
      <IconButton size="row" tone="destructive" onClick={onDelete} title="Delete">
        <Trash2 />
      </IconButton>
    </ActionGroup>
  )
}
