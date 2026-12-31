import * as Dialog from '@radix-ui/react-dialog'
import { Button } from '../../atoms/Button'
import { DialogFrame } from './DialogFrame'

interface Props {
  open: boolean
  onClose: () => void
  title: string
  description: string
}

export type InfoDialogProps = Props

export default function InfoDialog({ open, onClose, title, description }: InfoDialogProps) {
  return (
    <DialogFrame open={open} onClose={onClose} variant="compact" descriptionId="info-desc">
      <Dialog.Title className="dialog-title">{title}</Dialog.Title>
      <p id="info-desc" className="dialog-description">{description}</p>
      <div className="dialog-info-actions">
        <Button
          onClick={onClose}
          variant="solid-primary"
        >
          OK
        </Button>
      </div>
    </DialogFrame>
  )
}
