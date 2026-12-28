import * as Dialog from '@radix-ui/react-dialog'
import { Button } from '../../../../ui/atoms/Button'
import { DialogFrame } from '../../../../ui/components/overlays/DialogFrame'

import type { InfoDialogProps } from '../../../../components/InfoDialog'

export function ClassicInfoDialog({ open, onClose, title, description }: InfoDialogProps) {
  return (
    <DialogFrame open={open} onClose={onClose} variant="compact" descriptionId="info-desc">
      <Dialog.Title className="text-lg font-semibold text-gray-900">{title}</Dialog.Title>
      <p id="info-desc" className="mt-2 text-sm text-gray-600">{description}</p>
      <div className="mt-6 flex justify-end">
        <Button
          onClick={onClose}
          variant="solid-primary"
        >
          OK
        </Button>
      </div>
    </DialogFrame>
  )
}
