import * as Dialog from '@radix-ui/react-dialog'
import type { ReactNode } from 'react'

const variants = {
  compact: {
    overlay: 'fixed inset-0 bg-black/40 z-40',
    content: 'fixed left-1/2 top-1/2 z-50 w-full max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-xl bg-white p-6 shadow-lg focus:outline-none',
  },
  entity: {
    overlay: 'fixed inset-0 bg-black/40 z-40',
    content: 'fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl bg-white shadow-lg focus:outline-none flex flex-col max-h-[90vh]',
  },
  drawer: {
    overlay: 'fixed inset-0 z-40 bg-black/50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 duration-200',
    content: 'fixed inset-y-0 right-0 z-50 flex w-full max-w-[480px] flex-col border-l border-border bg-surface-1 shadow-2xl focus:outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:slide-in-from-right data-[state=closed]:slide-out-to-right duration-300',
  },
} as const

interface DialogFrameProps {
  open: boolean
  onClose: () => void
  variant: keyof typeof variants
  descriptionId?: string
  children: ReactNode
}

export function DialogFrame({ open, onClose, variant, descriptionId, children }: DialogFrameProps) {
  const { overlay, content } = variants[variant]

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
