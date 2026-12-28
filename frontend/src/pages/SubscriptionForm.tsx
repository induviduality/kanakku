import { useRenderer } from '../designs/useRenderer'
import { useSubscriptionFormPageController } from '../features/subscriptions/useSubscriptionFormPageController'
import { ClassicSubscriptionFormPage } from '../designs/classic/pages/ClassicSubscriptionFormPage'

export default function SubscriptionFormPage() {
  const model = useSubscriptionFormPageController()
  const View = useRenderer('SubscriptionFormPage', ClassicSubscriptionFormPage)
  return <View {...model} />
}
