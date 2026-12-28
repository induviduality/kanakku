import { ClassicImportReviewActions } from '../../designs/classic/features/imports/ClassicImportReviewActions'
import { useDesign } from '../../designs/context'

export interface ImportReviewActionsProps {
  selectedCount: number
  recordCount: number
  hasDuplicates: boolean
  hasAccount: boolean
  confirming: boolean
  rejecting: boolean
  onConfirm: (force: boolean) => void
  onReject: () => void
}

export function ImportReviewActions(props: ImportReviewActionsProps) {
  const { renderers } = useDesign()
  const View = renderers?.ImportReviewActions ?? ClassicImportReviewActions
  return <View {...props} />
}
