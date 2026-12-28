import { useRenderer } from '../designs/useRenderer'
import { useSubscriptionsPageController } from '../features/subscriptions/useSubscriptionsPageController'
import { ClassicSubscriptionsPage } from '../designs/classic/pages/ClassicSubscriptionsPage'

export default function Subscriptions() {
  const model = useSubscriptionsPageController()
  const View = useRenderer('SubscriptionsPage', ClassicSubscriptionsPage)
  return <View {...model} />
}
