import { ClassicReportsPage } from '../designs/classic/pages/ClassicReportsPage'
import { useDesign } from '../designs/context'
import { useReportsPageController } from '../features/reports/useReportsPageController'

export default function Reports() {
  const model = useReportsPageController()
  const { renderers } = useDesign()
  const View = renderers?.ReportsPage ?? ClassicReportsPage
  return <View {...model} />
}
