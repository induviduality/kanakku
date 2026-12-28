import { Drawer,DrawerRow,DrawerSection } from '../../../../ui/components/overlays/Drawer'
import { PaymentMethodsList } from '../../../../features/accounts/PaymentMethodsList'
import type { AccountDrawerModel } from '../../../../features/accounts/useAccountDrawerController'
import { TONE_CLASS } from '../../../../lib/balance'
import { Button } from '../../../../ui/atoms/Button'

export function ClassicAccountDrawer({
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
        <div className="space-y-6 p-5">
          {/* Hero */}
          <div className="kk-panel space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-semibold text-fg">{account.name}</p>
                <span className="kk-chip kk-chip-neutral mt-1">{TYPE_LABEL[account.type]}</span>
              </div>
              {!account.is_active && (
                <span className="kk-chip kk-chip-warning">Inactive</span>
              )}
            </div>
            <div>
              <p className="text-xs text-fg-muted">{liability ? 'Amount owed' : 'Current balance'}</p>
              <p className={`text-2xl font-bold kk-mono mt-0.5 ${disp ? TONE_CLASS[disp.tone] : 'text-fg'}`}>
                {account.currency} {disp?.label}
              </p>
            </div>
          </div>

          {/* Details */}
          <DrawerSection label="Details">
            <div className="kk-panel">
              <DrawerRow label="Type"     value={TYPE_LABEL[account.type]} />
              <DrawerRow label="Currency" value={account.currency} />
              <DrawerRow
              label="Status"
              value={
                <Button variant="unstyled"
                  onClick={toggleActive}
                  disabled={patchPending}
                  className={`kk-chip cursor-pointer transition-opacity disabled:opacity-50 ${account.is_active ? 'kk-chip-positive' : 'kk-chip-warning'}`}
                >
                  {account.is_active ? 'Active' : 'Inactive'}
                </Button>
              }
            />
              <DrawerRow
                label={liability ? 'Opening outstanding' : 'Opening balance'}
                value={<span className="kk-mono">{account.currency} {opening.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>}
              />
              <DrawerRow
                label="Created"
                value={new Date(account.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
              />
            </div>
          </DrawerSection>

          {/* Payment methods */}
          {account.type !== 'credit_card' && (
            <DrawerSection label="Payment methods">
              <PaymentMethodsList accountId={account.id} />
            </DrawerSection>
          )}

          {/* Tagged earmarks */}
          {accountEarmarks.length > 0 && (
            <DrawerSection label={`Tagged Earmarks (${accountEarmarks.length})`}>
              <div className="kk-panel divide-y divide-border p-0 overflow-hidden">
                {accountEarmarks.map((e) => (
                  <div key={e.id} className="flex items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <span>{e.icon || '🏷️'}</span>
                      <span className="text-sm font-medium text-fg truncate">{e.name}</span>
                    </div>
                    <span className="text-sm font-bold text-fg kk-mono shrink-0 ml-2">
                      ₹{parseFloat(e.amount).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </DrawerSection>
          )}
        </div>
      )}
    </Drawer>
  )
}
