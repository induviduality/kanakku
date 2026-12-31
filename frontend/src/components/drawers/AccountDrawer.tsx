import { Badge } from '../../ui/atoms/Badge'
import { Card } from '../../ui/components/Card'
import { useAccountDrawerController } from '../../features/accounts/useAccountDrawerController'
import { Drawer } from '../../ui/components/overlays/Drawer'
import { KeyValueRow } from '../../ui/molecules/KeyValueRow'
import { DetailSection } from '../../ui/molecules/DetailSection'
import { PaymentMethodsList } from '../accounts/PaymentMethodsList'
import type { AccountDrawerModel } from '../../features/accounts/useAccountDrawerController'
import { Button } from '../../ui/atoms/Button'

export function AccountDrawer(props: Parameters<typeof useAccountDrawerController>[0]) {
  const model = useAccountDrawerController(props)

  return <AccountDrawerContent {...model} />
}

function AccountDrawerContent({
  account,
  onClose,
  TYPE_LABEL,
  liability,
  disp,
  toggleActive,
  patchPending,
  opening,
  accountEarmarks,
}: AccountDrawerModel) {

  return (
    <Drawer open={!!account} onClose={onClose} title={account?.name ?? 'Account'}>
      {account && (
        <div className="drawer-content">
          {/* Hero */}
          <Card className="content-stack">
            <div className="account-drawer-heading-row">
              <div>
                <p className="small-heading">{account.name}</p>
                <Badge className="field-control" tone="neutral">{TYPE_LABEL[account.type]}</Badge>
              </div>
              {!account.is_active && (
                <Badge tone="warning">Inactive</Badge>
              )}
            </div>
            <div>
              <p className="muted-caption">{liability ? 'Amount owed' : 'Current balance'}</p>
              <p className="numeric-text account-drawer-title balance-value" data-tone={disp?.tone ?? "neutral"}>
                {account.currency} {disp?.label}
              </p>
            </div>
          </Card>

          {/* Details */}
          <DetailSection label="Details">
            <Card >
              <KeyValueRow label="Type"     value={TYPE_LABEL[account.type]} />
              <KeyValueRow label="Currency" value={account.currency} />
              <KeyValueRow
              label="Status"
              value={
                <Button variant="unstyled"
                  onClick={toggleActive}
                  disabled={patchPending}
                  className={`badge account-drawer-action ${account.is_active ? "badge-positive" : "badge-warning"}`}
                >
                  {account.is_active ? 'Active' : 'Inactive'}
                </Button>
              }
            />
              <KeyValueRow
                label={liability ? 'Opening outstanding' : 'Opening balance'}
                value={<span className="numeric-text">{account.currency} {opening.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>}
              />
              <KeyValueRow
                label="Created"
                value={new Date(account.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
              />
            </Card>
          </DetailSection>

          {/* Payment methods */}
          {account.type !== 'credit_card' && (
            <DetailSection label="Payment methods">
              <PaymentMethodsList accountId={account.id} />
            </DetailSection>
          )}

          {/* Tagged earmarks */}
          {accountEarmarks.length > 0 && (
            <DetailSection label={`Tagged Earmarks (${accountEarmarks.length})`}>
              <Card className="account-drawer-scroll-area">
                {accountEarmarks.map((e) => (
                  <div key={e.id} className="account-drawer-heading-row-centered">
                    <div className="account-drawer-row">
                      <span>{e.icon || '🏷️'}</span>
                      <span className="row-title">{e.name}</span>
                    </div>
                    <span className="numeric-text account-drawer-text">
                      ₹{parseFloat(e.amount).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </Card>
            </DetailSection>
          )}
        </div>
      )}
    </Drawer>
  )
}
