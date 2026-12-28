import { useRenderer } from '../designs/useRenderer'
import { useImportReviewPageController } from '../features/imports/useImportReviewPageController'
import { ClassicImportReviewPage } from '../designs/classic/pages/ClassicImportReviewPage'

export default function ImportReview() {
  const model = useImportReviewPageController()
  const View = useRenderer('ImportReviewPage', ClassicImportReviewPage)
  return <View {...model} />
}
