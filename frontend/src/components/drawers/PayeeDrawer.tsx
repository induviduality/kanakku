import { type Payee } from '../../api/payees'
import { ClassicPayeeDrawer } from '../../designs/classic/features/payees/ClassicPayeeDrawer'
import { useDesign } from '../../designs/context'

interface Props {
  payee: Payee | null
  onClose: () => void
}

export type PayeeDrawerProps = Props

export function PayeeDrawer(props: PayeeDrawerProps) {
  const { renderers } = useDesign()
  const View = renderers?.PayeeDrawer ?? ClassicPayeeDrawer
  return <View {...props} />
}
