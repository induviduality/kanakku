import * as Dialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { Button } from '../../atoms/Button'
import { DialogFrame } from './DialogFrame'

export interface DrawerProps {
  open: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
  headerAction?: React.ReactNode
}

export function Drawer({ open, onClose, title, children, headerAction }: DrawerProps) {
  return (
    <DialogFrame open={open} onClose={onClose} variant="drawer">
      <div className="drawer-header">
        <Dialog.Title className="drawer-title">{title}</Dialog.Title>
        <div className="drawer-actions">
          {headerAction}
          <Dialog.Close asChild>
            <Button variant="unstyled"
              className="drawer-close"
              aria-label="Close"
            >
              <X className="drawer-close-icon" />
            </Button>
          </Dialog.Close>
        </div>
      </div>
      <div className="drawer-body">{children}</div>
    </DialogFrame>
  )
}

export { DetailSection as DrawerSection } from '../../molecules/DetailSection'
export { KeyValueRow as DrawerRow } from '../../molecules/KeyValueRow'
