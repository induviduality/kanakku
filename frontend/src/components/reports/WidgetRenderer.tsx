import { ClassicWidgetRenderer } from '../../designs/classic/features/reports/ClassicWidgetRenderer'
import { useDesign } from '../../designs/context'
import { getWidgetRendererModel,type WidgetRendererProps } from '../../features/reports/widgetRendererModel'

export default function WidgetRenderer(props: WidgetRendererProps) {
  const { renderers } = useDesign()
  const View = renderers?.WidgetRenderer ?? ClassicWidgetRenderer
  return <View {...getWidgetRendererModel(props)} />
}
