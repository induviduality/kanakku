import { ClassicImportsPage } from '../designs/classic/pages/ClassicImportsPage'
import { useDesign } from '../designs/context'
import { useImportsPageController } from '../features/imports/useImportsPageController'

export default function Imports() {
  const model = useImportsPageController()
  const { renderers } = useDesign()
  const View = renderers?.ImportsPage ?? ClassicImportsPage
  return <View {...model} />
}
