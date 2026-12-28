import { useRenderer } from '../../designs/useRenderer'
import { useSubscriptionFormController } from './useSubscriptionFormController'
import { ClassicSubscriptionForm } from '../../designs/classic/features/subscriptions/ClassicSubscriptionForm'

export function SubscriptionForm(props: Parameters<typeof useSubscriptionFormController>[0]) {
  const model = useSubscriptionFormController(props)
  const View = useRenderer('SubscriptionForm', ClassicSubscriptionForm)
  return <View {...model} />
}
