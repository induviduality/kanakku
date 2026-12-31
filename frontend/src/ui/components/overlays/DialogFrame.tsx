import * as Dialog from '@radix-ui/react-dialog'
import type { ReactNode } from 'react'

export type DialogVariant = 'compact' | 'entity' | 'drawer'

interface DialogFrameProps {
  open: boolean
  onClose: () => void
  variant: DialogVariant
  descriptionId?: string
  children: ReactNode
}

export function DialogFrame({ open, onClose, variant, descriptionId, children }: DialogFrameProps) {

  return (
    <Dialog.Root open={open} onOpenChange={next => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" data-variant={variant} />
        <Dialog.Content className="dialog-content" data-variant={variant} aria-describedby={descriptionId}>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
