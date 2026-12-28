import { useRenderer } from '../designs/useRenderer'
import { useReportDashboardPageController } from '../features/reports/useReportDashboardPageController'
import { ClassicReportDashboardPage } from '../designs/classic/pages/ClassicReportDashboardPage'

export default function ReportDashboard() {
  const model = useReportDashboardPageController()
  const View = useRenderer('ReportDashboardPage', ClassicReportDashboardPage)
  return <View {...model} />
}
