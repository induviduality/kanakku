import type { ReactNode } from 'react'
import { ClassicReviewDialog } from '../../../designs/classic/components/ClassicReviewDialog'
import { useDesign } from '../../../designs/context'

export interface ReviewDialogProps {
  title: ReactNode
  description: ReactNode
  onClose: () => void
  dismissible?: boolean
  bodyClassName: string
  footerClassName: string
  footer: ReactNode
  children: ReactNode
  dialogs?: ReactNode
}

export function ReviewDialog(props: ReviewDialogProps) {
  const { renderers } = useDesign()
  const View = renderers?.ReviewDialog ?? ClassicReviewDialog
  return <View {...props} />
}
