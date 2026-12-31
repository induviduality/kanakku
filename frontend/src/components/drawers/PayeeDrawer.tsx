import { Badge } from '../../ui/atoms/Badge'
import { Card } from '../../ui/components/Card'
import type { Payee } from '../../api/payees'
import { Drawer } from '../../ui/components/overlays/Drawer'
import { KeyValueRow } from '../../ui/molecules/KeyValueRow'
import { DetailSection } from '../../ui/molecules/DetailSection'

interface Props {
  payee: Payee | null
  onClose: () => void
}

export type PayeeDrawerProps = Props

const TYPE_LABEL: Record<Payee['type'], string> = {
  merchant: 'Merchant',
  person:   'Person',
  business: 'Business',
  other:    'Other',
}

export function PayeeDrawer({ payee, onClose }: PayeeDrawerProps) {
  return (
    <Drawer open={!!payee} onClose={onClose} title={payee?.name ?? 'Payee'}>
      {payee && (
        <div className="drawer-content">
          {/* Hero */}
          <Card className="payee-drawer-row">
            <div className="icon-box payee-drawer-content">
              <span className="payee-drawer-title">
                {payee.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <p className="small-heading">{payee.name}</p>
              <Badge className="field-control" tone="neutral">{TYPE_LABEL[payee.type]}</Badge>
            </div>
          </Card>

          {/* Details */}
          <DetailSection label="Details">
            <Card >
              <KeyValueRow label="Type" value={TYPE_LABEL[payee.type]} />
              <KeyValueRow label="Status" value={payee.is_active ? 'Active' : 'Inactive'} />
              {payee.notes && <KeyValueRow label="Notes" value={payee.notes} />}
              <KeyValueRow
                label="Added"
                value={new Date(payee.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
              />
            </Card>
          </DetailSection>

          {payee.default_category_ids.length > 0 && (
            <DetailSection label="Default categories">
              <p className="faint-caption">{payee.default_category_ids.length} configured</p>
            </DetailSection>
          )}
        </div>
      )}
    </Drawer>
  )
}
