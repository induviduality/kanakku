import { useRenderer } from '../designs/useRenderer'
import { useSubscriptionDetailPageController } from '../features/subscriptions/useSubscriptionDetailPageController'
import { ClassicSubscriptionDetailPage } from '../designs/classic/pages/ClassicSubscriptionDetailPage'

export default function SubscriptionDetail() {
  const model = useSubscriptionDetailPageController()
  const View = useRenderer('SubscriptionDetailPage', ClassicSubscriptionDetailPage)
  return <View {...model} />
}
