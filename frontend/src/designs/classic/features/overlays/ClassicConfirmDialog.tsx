import * as Dialog from '@radix-ui/react-dialog'
import { Button } from '../../../../ui/atoms/Button'
import { DialogFrame } from '../../../../ui/components/overlays/DialogFrame'

import type { ConfirmDialogProps } from '../../../../components/ConfirmDialog'

export function ClassicConfirmDialog({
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
