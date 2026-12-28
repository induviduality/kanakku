import type { ReactNode } from 'react'
import type { SubscriptionFormModel } from './useSubscriptionFormController'
import { ClassicSubscriptionForm } from '../../designs/classic/features/subscriptions/ClassicSubscriptionForm'
import { useDesign } from '../../designs/context'
import { useSubscriptionFormController } from './useSubscriptionFormController'

export function SubscriptionForm(props: Parameters<typeof useSubscriptionFormController>[0]) {
  const model = useSubscriptionFormController(props)
  return <SubscriptionFormView model={model} />
}

export function SubscriptionFormView({ model, cancel = model.cancel }: { model: SubscriptionFormModel; cancel?: ReactNode }) {
  const { renderers } = useDesign()
  const View = renderers?.SubscriptionForm ?? ClassicSubscriptionForm
  return <View {...model} cancel={cancel} />
}
