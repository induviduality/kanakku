import type { ReactNode } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { Button } from '../../atoms/Button'
import { DialogFrame } from './DialogFrame'

interface Props {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
}

export type EntityModalProps = Props

export default function EntityModal({ open, onClose, title, children }: EntityModalProps) {
  return (
    <DialogFrame open={open} onClose={onClose} variant="entity">
      <div className="entity-dialog-header">
        <Dialog.Title className="dialog-title">{title}</Dialog.Title>
        <Dialog.Close asChild>
          <Button variant="unstyled"
            className="entity-dialog-close"
            aria-label="Close"
          >
            ×
          </Button>
        </Dialog.Close>
      </div>
      <div className="entity-dialog-body">
        {children}
      </div>
    </DialogFrame>
  )
}
