import { ClassicDisputeResolveModal } from '../../designs/classic/features/disputes/ClassicDisputeResolveModal'
import { useDesign } from '../../designs/context'
import { useDisputeResolveModalController } from './useDisputeResolveModalController'

export function DisputeResolveModal(props: Parameters<typeof useDisputeResolveModalController>[0]) {
  const model = useDisputeResolveModalController(props)
  const { renderers } = useDesign()
  const View = renderers?.DisputeResolveModal ?? ClassicDisputeResolveModal
  return <View {...model} />
}

export { GroupCard } from '../../designs/classic/features/disputes/ClassicDisputeResolveModal'
