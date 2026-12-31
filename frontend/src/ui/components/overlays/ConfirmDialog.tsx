import * as Dialog from '@radix-ui/react-dialog'
import { Button } from '../../atoms/Button'
import { DialogFrame } from './DialogFrame'

interface Props {
  open: boolean
  onConfirm: () => void
  onCancel: () => void
  title: string
  description: string
  confirmLabel?: string
  isDestructive?: boolean
}

export type ConfirmDialogProps = Props

export default function ConfirmDialog({
  open,
  onConfirm,
  onCancel,
  title,
  description,
  confirmLabel = 'Confirm',
  isDestructive = false,
}: ConfirmDialogProps) {
  return (
    <DialogFrame open={open} onClose={onCancel} variant="compact" descriptionId="confirm-desc">
      <Dialog.Title className="dialog-title">{title}</Dialog.Title>
      <p id="confirm-desc" className="dialog-description">{description}</p>
      <div className="dialog-confirm-actions">
        <Button
          onClick={onCancel}
          variant="outline"
        >
          Cancel
        </Button>
        <Button
          onClick={onConfirm}
          variant={isDestructive ? 'solid-destructive' : 'solid-primary'}
        >
          {confirmLabel}
        </Button>
      </div>
    </DialogFrame>
  )
}
