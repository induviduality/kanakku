import { ClassicCashFlowChart } from '../../designs/classic/features/dashboard/ClassicCashFlowChart'
import { useDesign } from '../../designs/context'
import { getCashFlowChartModel,type CashFlowChartProps } from '../../features/dashboard/cashFlowChartModel'

export { CustomTooltip } from '../../designs/classic/features/dashboard/ClassicCashFlowChart'
export { formatINR } from '../../features/dashboard/cashFlowChartModel'

export default function CashFlowChart(props: CashFlowChartProps) {
  const { renderers } = useDesign()
  const View = renderers?.CashFlowChart ?? ClassicCashFlowChart
  return <View {...getCashFlowChartModel(props)} />
}
