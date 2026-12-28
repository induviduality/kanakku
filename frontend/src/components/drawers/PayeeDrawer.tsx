import { Badge } from '../../ui/atoms/Badge'
import { Card } from '../../ui/components/Card'
import type { Payee } from '../../api/payees'
import { Drawer, DrawerRow, DrawerSection } from '../../ui/components/overlays/Drawer'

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
            <div className="kk-icon-box payee-drawer-content">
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
          <DrawerSection label="Details">
            <Card >
              <DrawerRow label="Type" value={TYPE_LABEL[payee.type]} />
              <DrawerRow label="Status" value={payee.is_active ? 'Active' : 'Inactive'} />
              {payee.notes && <DrawerRow label="Notes" value={payee.notes} />}
              <DrawerRow
                label="Added"
                value={new Date(payee.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
              />
            </Card>
          </DrawerSection>

          {payee.default_category_ids.length > 0 && (
            <DrawerSection label="Default categories">
              <p className="faint-caption">{payee.default_category_ids.length} configured</p>
            </DrawerSection>
          )}
        </div>
      )}
    </Drawer>
  )
}
