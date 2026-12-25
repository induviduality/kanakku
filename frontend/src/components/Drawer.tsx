import { Button } from '../ui/atoms/Button'
import * as Dialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { DialogFrame } from '../ui/components/overlays/DialogFrame'
export { DetailSection as DrawerSection } from '../ui/molecules/DetailSection'
export { KeyValueRow as DrawerRow } from '../ui/molecules/KeyValueRow'

interface DrawerProps {
  open: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
  headerAction?: React.ReactNode
}

export function Drawer({ open, onClose, title, children, headerAction }: DrawerProps) {
  return (
    <DialogFrame open={open} onClose={onClose} variant="drawer">
      <div className="flex shrink-0 items-center justify-between border-b border-border px-5 py-4">
        <Dialog.Title className="text-sm font-semibold text-fg">{title}</Dialog.Title>
        <div className="flex items-center gap-1">
          {headerAction}
          <Dialog.Close asChild>
            <Button variant="unstyled"
              className="rounded p-1.5 text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </Button>
          </Dialog.Close>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">{children}</div>
    </DialogFrame>
  )
}
