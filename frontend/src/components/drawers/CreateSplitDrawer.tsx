import { Drawer } from '../../ui/components/overlays/Drawer'
import { SplitForm } from '../forms/SplitForm'

interface Props {
  open: boolean
  onClose: () => void
  onCreated?: (splitId: string) => void
}

export function CreateSplitDrawer({ open, onClose, onCreated }: Props) {
  return (
    <Drawer open={open} onClose={onClose} title="Create Split">
      {open && <SplitForm onClose={onClose} onSuccess={onCreated} />}
    </Drawer>
  )
}
