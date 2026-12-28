import { ClassicImportReviewPage } from '../designs/classic/pages/ClassicImportReviewPage'
import { useDesign } from '../designs/context'
import { useImportReviewPageController } from '../features/imports/useImportReviewPageController'

export default function ImportReview() {
  const model = useImportReviewPageController()
  const { renderers } = useDesign()
  const View = renderers?.ImportReviewPage ?? ClassicImportReviewPage
  return <View {...model} />
}
