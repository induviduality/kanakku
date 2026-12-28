import { ClassicRecordRow } from '../../designs/classic/features/imports/ClassicRecordRow'
import { useDesign } from '../../designs/context'
import { useRecordRowController } from './useRecordRowController'

export function RecordRow(props: Parameters<typeof useRecordRowController>[0]) {
  const model = useRecordRowController(props)
  const { renderers } = useDesign()
  const View = renderers?.RecordRow ?? ClassicRecordRow
  return <View {...model} />
}
