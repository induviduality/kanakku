import { ClassicSubscriptionDetailPage } from '../designs/classic/pages/ClassicSubscriptionDetailPage'
import { useDesign } from '../designs/context'
import { useSubscriptionDetailPageController } from '../features/subscriptions/useSubscriptionDetailPageController'

export default function SubscriptionDetail() {
  const model = useSubscriptionDetailPageController()
  const { renderers } = useDesign()
  const View = renderers?.SubscriptionDetailPage ?? ClassicSubscriptionDetailPage
  return <View {...model} />
}
