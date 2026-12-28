import { ClassicSubscriptionsPage } from '../designs/classic/pages/ClassicSubscriptionsPage'
import { useDesign } from '../designs/context'
import { useSubscriptionsPageController } from '../features/subscriptions/useSubscriptionsPageController'

export default function Subscriptions() {
  const model = useSubscriptionsPageController()
  const { renderers } = useDesign()
  const View = renderers?.SubscriptionsPage ?? ClassicSubscriptionsPage
  return <View {...model} />
}
