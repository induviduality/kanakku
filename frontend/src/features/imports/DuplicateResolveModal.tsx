import { ClassicDuplicateResolveModal } from '../../designs/classic/features/imports/ClassicDuplicateResolveModal'
import { useDesign } from '../../designs/context'
import { useDuplicateResolveModalController } from './useDuplicateResolveModalController'

export function DuplicateResolveModal(props: Parameters<typeof useDuplicateResolveModalController>[0]) {
  const model = useDuplicateResolveModalController(props)
  const { renderers } = useDesign()
  const View = renderers?.DuplicateResolveModal ?? ClassicDuplicateResolveModal
  return <View {...model} />
}
