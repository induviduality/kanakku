import { ClassicSchemaReferencePanel } from '../../designs/classic/features/reports/ClassicSchemaReferencePanel'
import { useDesign } from '../../designs/context'
import { useSchemaReferencePanelController } from '../../features/reports/useSchemaReferencePanelController'

export default function SchemaReferencePanel(props: Parameters<typeof useSchemaReferencePanelController>[0]) {
  const model = useSchemaReferencePanelController(props)
  const { renderers } = useDesign()
  const View = renderers?.SchemaReferencePanel ?? ClassicSchemaReferencePanel
  return <View {...model} />
}
