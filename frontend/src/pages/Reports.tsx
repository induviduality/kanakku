import { useRenderer } from '../designs/useRenderer'
import { useReportsPageController } from '../features/reports/useReportsPageController'
import { ClassicReportsPage } from '../designs/classic/pages/ClassicReportsPage'

export default function Reports() {
  const model = useReportsPageController()
  const View = useRenderer('ReportsPage', ClassicReportsPage)
  return <View {...model} />
}
