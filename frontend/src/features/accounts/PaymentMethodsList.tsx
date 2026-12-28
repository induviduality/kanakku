import { useDesign } from '../../designs/context'
import { ClassicPaymentMethodsList } from '../../designs/classic/features/accounts/ClassicPaymentMethodsList'
import { usePaymentMethodsListController } from './usePaymentMethodsListController'

export function PaymentMethodsList(props: Parameters<typeof usePaymentMethodsListController>[0]) {
  const model = usePaymentMethodsListController(props)
  const { renderers } = useDesign()
  const View = renderers?.PaymentMethodsList ?? ClassicPaymentMethodsList
  return <View {...model} />
}
