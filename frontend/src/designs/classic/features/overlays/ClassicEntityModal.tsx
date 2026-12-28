import * as Dialog from '@radix-ui/react-dialog'
import { Button } from '../../../../ui/atoms/Button'
import { DialogFrame } from '../../../../ui/components/overlays/DialogFrame'

import type { EntityModalProps } from '../../../../components/EntityModal'

export function ClassicEntityModal({ open, onClose, title, children }: EntityModalProps) {
  return (
    <DialogFrame open={open} onClose={onClose} variant="entity">
      <div className="flex items-center justify-between px-6 pt-6 pb-4 shrink-0">
        <Dialog.Title className="text-lg font-semibold text-gray-900">{title}</Dialog.Title>
        <Dialog.Close asChild>
          <Button variant="unstyled"
            className="text-gray-400 hover:text-gray-600 text-xl leading-none"
            aria-label="Close"
          >
            ×
          </Button>
        </Dialog.Close>
      </div>
      <div className="overflow-y-auto px-6 pb-6 flex-1">
        {children}
      </div>
    </DialogFrame>
  )
}
