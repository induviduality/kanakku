import { useRenderer } from '../../designs/useRenderer'
import { useWidgetEditorController } from '../../features/reports/useWidgetEditorController'
import { ClassicWidgetEditor } from '../../designs/classic/features/reports/ClassicWidgetEditor'

export default function WidgetEditor(props: Parameters<typeof useWidgetEditorController>[0]) {
  const model = useWidgetEditorController(props)
  const View = useRenderer('WidgetEditor', ClassicWidgetEditor)
  return <View {...model} />
}
