import * as Dialog from '@radix-ui/react-dialog'
import type { ReactNode } from 'react'
import type { DialogVariant } from '../../../designs/styles'
import { useDesign } from '../../../designs/context'

interface DialogFrameProps {
  open: boolean
  onClose: () => void
  variant: DialogVariant
  descriptionId?: string
  children: ReactNode
}

export function DialogFrame({ open, onClose, variant, descriptionId, children }: DialogFrameProps) {
  const { styles } = useDesign()
  const { overlay, content } = styles.dialog[variant]

  return (
    <Dialog.Root open={open} onOpenChange={next => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className={overlay} />
        <Dialog.Content className={content} aria-describedby={descriptionId}>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
