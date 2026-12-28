import { ClassicImportUploadPage } from '../designs/classic/pages/ClassicImportUploadPage'
import { useDesign } from '../designs/context'
import { useImportUploadPageController } from '../features/imports/useImportUploadPageController'

export default function ImportUpload() {
  const model = useImportUploadPageController()
  const { renderers } = useDesign()
  const View = renderers?.ImportUploadPage ?? ClassicImportUploadPage
  return <View {...model} />
}
