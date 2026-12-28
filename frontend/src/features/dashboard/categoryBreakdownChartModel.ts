import type { CategoryBreakdownItem } from '../../api/dashboard'

export function getCategoryBreakdownChartModel(items: CategoryBreakdownItem[]) {
  const data = items.map((item) => ({
    name: item.name,
    value: parseFloat(item.amount),
    percentage: item.percentage,
  }))

  return { data }
}

export type CategoryBreakdownChartModel = ReturnType<typeof getCategoryBreakdownChartModel>
