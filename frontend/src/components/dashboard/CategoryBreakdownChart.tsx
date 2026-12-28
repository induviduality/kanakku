import type { CategoryBreakdownItem } from '../../api/dashboard'
import { ClassicCategoryBreakdownChart } from '../../designs/classic/features/dashboard/ClassicCategoryBreakdownChart'
import { useDesign } from '../../designs/context'
import { getCategoryBreakdownChartModel } from '../../features/dashboard/categoryBreakdownChartModel'

export default function CategoryBreakdownChart({ items }: { items: CategoryBreakdownItem[] }) {
  const { renderers } = useDesign()
  const View = renderers?.CategoryBreakdownChart ?? ClassicCategoryBreakdownChart
  return <View {...getCategoryBreakdownChartModel(items)} />
}
