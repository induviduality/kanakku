import { ClassicSubscriptionFormPage } from '../designs/classic/pages/ClassicSubscriptionFormPage'
import { useDesign } from '../designs/context'
import { useSubscriptionFormPageController } from '../features/subscriptions/useSubscriptionFormPageController'

export default function SubscriptionFormPage() {
  const model = useSubscriptionFormPageController()
  const { renderers } = useDesign()
  const View = renderers?.SubscriptionFormPage ?? ClassicSubscriptionFormPage
  return <View {...model} />
}
