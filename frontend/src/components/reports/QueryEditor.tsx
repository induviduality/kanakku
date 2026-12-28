import { ClassicQueryEditor } from '../../designs/classic/features/reports/ClassicQueryEditor'
import { useDesign } from '../../designs/context'

export interface QueryEditorProps {
  value: string
  onChange: (value: string) => void
  onRun?: () => void
  disabled?: boolean
}

export default function QueryEditor(props: QueryEditorProps) {
  const { renderers } = useDesign()
  const View = renderers?.QueryEditor ?? ClassicQueryEditor
  return <View {...props} />
}
