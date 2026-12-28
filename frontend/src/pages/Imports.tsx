import { useRenderer } from '../designs/useRenderer'
import { useImportsPageController } from '../features/imports/useImportsPageController'
import { ClassicImportsPage } from '../designs/classic/pages/ClassicImportsPage'

export default function Imports() {
  const model = useImportsPageController()
  const View = useRenderer('ImportsPage', ClassicImportsPage)
  return <View {...model} />
}
