import * as Dialog from '@radix-ui/react-dialog'
import { Button } from '../ui/atoms/Button'
import { DialogFrame } from '../ui/components/overlays/DialogFrame'

interface Props {
  open: boolean
  onConfirm: () => void
  onCancel: () => void
  title: string
  description: string
  confirmLabel?: string
  isDestructive?: boolean
}

export default function ConfirmDialog({
  open,
  onConfirm,
  onCancel,
  title,
  description,
  confirmLabel = 'Confirm',
  isDestructive = false,
}: Props) {
  return (
    <DialogFrame open={open} onClose={onCancel} variant="compact" descriptionId="confirm-desc">
      <Dialog.Title className="text-lg font-semibold text-gray-900">{title}</Dialog.Title>
      <p id="confirm-desc" className="mt-2 text-sm text-gray-600">{description}</p>
      <div className="mt-6 flex justify-end gap-3">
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
