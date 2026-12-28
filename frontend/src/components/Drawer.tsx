import * as Dialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { Button } from '../ui/atoms/Button'
import { DialogFrame } from '../ui/components/overlays/DialogFrame'
import { useDesign } from '../designs/context'

export interface DrawerProps {
  open: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
  headerAction?: React.ReactNode
}

export function Drawer({ open, onClose, title, children, headerAction }: DrawerProps) {
  const { styles: { drawer } } = useDesign()
  return (
    <DialogFrame open={open} onClose={onClose} variant="drawer">
      <div className={drawer.header}>
        <Dialog.Title className={drawer.title}>{title}</Dialog.Title>
        <div className={drawer.actions}>
          {headerAction}
          <Dialog.Close asChild>
            <Button variant="unstyled"
              className={drawer.close}
              aria-label="Close"
            >
              <X className={drawer.closeIcon} />
            </Button>
          </Dialog.Close>
        </div>
      </div>
      <div className={drawer.body}>{children}</div>
    </DialogFrame>
  )
}

export { DetailSection as DrawerSection } from '../ui/molecules/DetailSection'
export { KeyValueRow as DrawerRow } from '../ui/molecules/KeyValueRow'
