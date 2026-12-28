import { ClassicConfirmDialog } from '../designs/classic/features/overlays/ClassicConfirmDialog'
import { useDesign } from '../designs/context'

interface Props {
  open: boolean
  onConfirm: () => void
  onCancel: () => void
  title: string
  description: string
  confirmLabel?: string
  isDestructive?: boolean
}

export type ConfirmDialogProps = Props

export default function ConfirmDialog(props: ConfirmDialogProps) {
  const { renderers } = useDesign()
  const View = renderers?.ConfirmDialog ?? ClassicConfirmDialog
  return <View {...props} />
}
