import type { WidgetEditorModel } from '../../features/reports/useWidgetEditorController'
import { ClassicWidgetEditor } from '../../designs/classic/features/reports/ClassicWidgetEditor'
import { useDesign } from '../../designs/context'
import { useWidgetEditorController } from '../../features/reports/useWidgetEditorController'

export default function WidgetEditor(props: Parameters<typeof useWidgetEditorController>[0]) {
  const model = useWidgetEditorController(props)
  return <WidgetEditorView model={model} />
}

export function WidgetEditorView({ model }: { model: WidgetEditorModel }) {
  const { renderers } = useDesign()
  const View = renderers?.WidgetEditor ?? ClassicWidgetEditor
  return <View {...model} />
}
