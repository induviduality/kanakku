import { ClassicInfoDialog } from '../designs/classic/features/overlays/ClassicInfoDialog'
import { useDesign } from '../designs/context'

interface Props {
  open: boolean
  onClose: () => void
  title: string
  description: string
}

export type InfoDialogProps = Props

export default function InfoDialog(props: InfoDialogProps) {
  const { renderers } = useDesign()
  const View = renderers?.InfoDialog ?? ClassicInfoDialog
  return <View {...props} />
}
