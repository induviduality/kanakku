import { Badge } from '../../ui/atoms/Badge'
import { Card } from '../../ui/components/Card'
import { usePaymentMethodsListController } from '../../features/accounts/usePaymentMethodsListController'
import type { PaymentMethodsListModel } from '../../features/accounts/usePaymentMethodsListController'

export function PaymentMethodsList(props: Parameters<typeof usePaymentMethodsListController>[0]) {
  const model = usePaymentMethodsListController(props)

  return <PaymentMethodsListContent {...model} />
}

const PM_TYPE_LABEL: Record<string, string> = { debit_card: 'Debit card', netbanking: 'Netbanking', upi: 'UPI' }

function PaymentMethodsListContent({ methods, isLoading }: PaymentMethodsListModel) {
  if (isLoading) return <div className="payment-methods-list-loading" />
  if (methods.length === 0) return <p className="faint-caption">No payment methods configured.</p>

  return (
    <Card className="payment-methods-list-scroll-area">
      {methods.map(pm => (
        <div key={pm.id} className="payment-methods-list-heading-row">
          <p className="payment-methods-list-text">{pm.name}</p>
          <div className="inline-content">
            <Badge tone="neutral">{PM_TYPE_LABEL[pm.type] ?? pm.type}</Badge>
            {!pm.is_active && <Badge tone="neutral">Inactive</Badge>}
          </div>
        </div>
      ))}
    </Card>
  )
}
