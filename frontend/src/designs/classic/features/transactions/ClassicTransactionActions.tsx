import { Pencil,Trash2 } from 'lucide-react'
import { Button } from '../../../../ui/atoms/Button'

import type { TransactionActionsProps } from '../../../../features/transactions/TransactionActions'

export function ClassicTransactionActions({ onEdit, onDelete, mobile = false }: TransactionActionsProps) {
  return (
    <div className={mobile ? 'mt-2 flex gap-1.5' : 'flex gap-1.5'} onClick={mobile ? e => e.stopPropagation() : undefined}>
      <Button variant="unstyled" onClick={onEdit} className="p-1.5 rounded text-fg-faint hover:text-accent hover:bg-accent/10 transition-colors" title="Edit">
        <Pencil className="w-3.5 h-3.5" />
      </Button>
      <Button variant="unstyled" onClick={onDelete} className="p-1.5 rounded text-fg-faint hover:text-negative-dim hover:bg-negative/10 transition-colors" title="Delete">
        <Trash2 className="w-3.5 h-3.5" />
      </Button>
    </div>
  )
}
