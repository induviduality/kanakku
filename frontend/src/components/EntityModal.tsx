import { Button } from '../ui/atoms/Button'
import type { ReactNode } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { DialogFrame } from '../ui/components/overlays/DialogFrame'

interface Props {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
}

export default function EntityModal({ open, onClose, title, children }: Props) {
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
