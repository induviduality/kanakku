import { usePaymentMethods } from '../../api/accounts'

const PM_TYPE_LABEL: Record<string, string> = { debit_card: 'Debit card', netbanking: 'Netbanking', upi: 'UPI' }

export function PaymentMethodsList({ accountId }: { accountId: string }) {
  const { data: methods = [], isLoading } = usePaymentMethods(accountId)

  if (isLoading) return <div className="h-8 animate-pulse rounded bg-surface-2" />
  if (methods.length === 0) return <p className="text-xs text-fg-faint">No payment methods configured.</p>

  return (
    <div className="kk-panel divide-y divide-border p-0 overflow-hidden">
      {methods.map(pm => (
        <div key={pm.id} className="flex items-center justify-between px-4 py-3">
          <p className="text-sm font-medium text-fg">{pm.name}</p>
          <div className="flex items-center gap-2">
            <span className="kk-chip kk-chip-neutral">{PM_TYPE_LABEL[pm.type] ?? pm.type}</span>
            {!pm.is_active && <span className="kk-chip kk-chip-neutral">Inactive</span>}
          </div>
        </div>
      ))}
    </div>
  )
}
