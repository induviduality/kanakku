import { ClassicReportDashboardPage } from '../designs/classic/pages/ClassicReportDashboardPage'
import { useDesign } from '../designs/context'
import { useReportDashboardPageController } from '../features/reports/useReportDashboardPageController'

export default function ReportDashboard() {
  const model = useReportDashboardPageController()
  const { renderers } = useDesign()
  const View = renderers?.ReportDashboardPage ?? ClassicReportDashboardPage
  return <View {...model} />
}
