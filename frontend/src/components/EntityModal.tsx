import type { ReactNode } from 'react'
import { ClassicEntityModal } from '../designs/classic/features/overlays/ClassicEntityModal'
import { useDesign } from '../designs/context'

interface Props {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
}

export type EntityModalProps = Props

export default function EntityModal(props: EntityModalProps) {
  const { renderers } = useDesign()
  const View = renderers?.EntityModal ?? ClassicEntityModal
  return <View {...props} />
}
