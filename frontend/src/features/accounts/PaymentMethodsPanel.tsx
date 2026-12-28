import { ClassicPaymentMethodsPanel } from '../../designs/classic/features/accounts/ClassicPaymentMethodsPanel'
import { useDesign } from '../../designs/context'
import { usePaymentMethodsPanelController } from './usePaymentMethodsPanelController'

export function PaymentMethodsPanel(props: Parameters<typeof usePaymentMethodsPanelController>[0]) {
  const model = usePaymentMethodsPanelController(props)
  const { renderers } = useDesign()
  const View = renderers?.PaymentMethodsPanel ?? ClassicPaymentMethodsPanel
  return <View {...model} />
}
