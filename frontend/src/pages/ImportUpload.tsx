import { useRenderer } from '../designs/useRenderer'
import { useImportUploadPageController } from '../features/imports/useImportUploadPageController'
import { ClassicImportUploadPage } from '../designs/classic/pages/ClassicImportUploadPage'

export default function ImportUpload() {
  const model = useImportUploadPageController()
  const View = useRenderer('ImportUploadPage', ClassicImportUploadPage)
  return <View {...model} />
}
