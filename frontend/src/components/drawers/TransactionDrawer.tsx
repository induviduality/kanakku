import { Card } from '../../ui/components/Card'
import { Badge, type BadgeTone } from '../../ui/atoms/Badge'
import type { TransactionType } from '../../api/transactions'
import { Drawer } from '../../ui/components/overlays/Drawer'
import { KeyValueRow } from '../../ui/molecules/KeyValueRow'
import { DetailSection } from '../../ui/molecules/DetailSection'
import { SplitDrawer } from './SplitDrawer'
import { useTransactionDrawerController, type TransactionDrawerModel } from '../../features/transactions/useTransactionDrawerController'
import { Button } from '../../ui/atoms/Button'

const TYPE_TONE: Record<TransactionType, BadgeTone> = {
  expense:         'negative',
  income:          'positive',
  transfer:        'neutral',
  opening_balance: 'accent',
}

function TransactionDrawerContent({
  txn,
  onClose,
  isExpense,
  isOpeningBalance,
  isTransfer,
  amount,
  TYPE_LABEL,
  accountMap,
  payeeMap,
  categoryMap,
  tagMap,
  budgetMap,
  split,
  setSplitDrawerOpen,
  splitTitle,
  splitDrawerOpen,
  resolvedSplitId,
}: TransactionDrawerModel) {

  return (
    <Drawer open={!!txn} onClose={onClose} title={txn?.description ?? 'Transaction'}>
      {txn && (
        <div className="transaction-drawer">
          {/* Hero amount */}
          <Card align="center">
            <p className="transaction-hero-amount" data-tone={isExpense ? "negative" : isOpeningBalance ? "accent" : "positive"}>
              {isExpense ? '−' : isTransfer ? '' : '+'}₹{amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
              {txn.currency !== 'INR' && (
                <span className="amount-currency">{txn.currency}</span>
              )}
            </p>
            <div className="transaction-hero-badge">
              <Badge tone={TYPE_TONE[txn.type]}>{TYPE_LABEL[txn.type]}</Badge>
            </div>
            <p className="transaction-hero-date">
              {new Date(txn.transacted_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}
              {' '}
              {new Date(txn.transacted_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
            </p>
          </Card>

          {/* Core details */}
          <DetailSection label="Details">
            <Card>
              <KeyValueRow label="Account" value={accountMap[txn.account_id] ?? txn.account_id} />
              {txn.payee_id && (
                <KeyValueRow label="Payee" value={payeeMap[txn.payee_id] ?? txn.payee_id} />
              )}
              {isTransfer && txn.to_account_id && (
                <KeyValueRow label="To account" value={accountMap[txn.to_account_id] ?? txn.to_account_id} />
              )}
              {isTransfer && txn.to_amount && (
                <KeyValueRow
                  label="To amount"
                  value={
                    <span className="numeric-text">
                      ₹{parseFloat(txn.to_amount).toLocaleString('en-IN')}
                      {txn.to_currency && txn.to_currency !== 'INR' && (
                        <span className="detail-currency">{txn.to_currency}</span>
                      )}
                    </span>
                  }
                />
              )}
              {txn.payment_method_name && (
                <KeyValueRow label="Payment method" value={txn.payment_method_name} />
              )}
              {txn.external_ref && (
                <KeyValueRow
                  label="Ref / UTR"
                  value={<span className="detail-reference">{txn.external_ref}</span>}
                />
              )}
              {txn.description && (
                <KeyValueRow label="Description" value={txn.description} />
              )}
            </Card>
          </DetailSection>

          {/* Categories */}
          {txn.category_ids.length > 0 && (
            <DetailSection label="Categories">
              <div className="badge-group">
                {txn.category_ids.map(id => (
                  <Badge key={id} tone="accent">
                    {categoryMap[id] ?? id}
                  </Badge>
                ))}
              </div>
            </DetailSection>
          )}

          {/* Tags */}
          {txn.tag_ids.length > 0 && (
            <DetailSection label="Tags">
              <div className="badge-group">
                {txn.tag_ids.map(id => (
                  <Badge key={id} tone="neutral">
                    {tagMap[id] ?? id}
                  </Badge>
                ))}
              </div>
            </DetailSection>
          )}

          {/* Linked budgets */}
          {txn.budget_ids.length > 0 && (
            <DetailSection label="Budgets">
              <div className="badge-group">
                {txn.budget_ids.map(id => (
                  <Badge key={id} tone="accent">
                    {budgetMap[id] ?? id.slice(0, 8) + '…'}
                  </Badge>
                ))}
              </div>
            </DetailSection>
          )}

          {/* Linked Split */}
          {split && (
            <DetailSection label="Linked Split">
              <Button variant="unstyled"
                onClick={() => setSplitDrawerOpen(true)}
                className="linked-entity"
              >
                <p className="linked-entity-title">{splitTitle ?? '—'}</p>
                <p className="linked-entity-action">View split details →</p>
              </Button>
            </DetailSection>
          )}

          {/* Notes */}
          {txn.notes && (
            <DetailSection label="Notes">
              <p className="detail-notes">{txn.notes}</p>
            </DetailSection>
          )}

          {/* Meta */}
          <DetailSection label="Meta">
            <Card>
              <KeyValueRow label="ID" value={<span className="detail-id">{txn.id}</span>} />
              <KeyValueRow
                label="Created"
                value={new Date(txn.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
              />
              {txn.updated_at !== txn.created_at && (
                <KeyValueRow
                  label="Updated"
                  value={new Date(txn.updated_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                />
              )}
              {txn.subscription_id && (
                <KeyValueRow label="Subscription" value={<span className="detail-id">{txn.subscription_id.slice(0, 8) + '…'}</span>} />
              )}
              {txn.import_record_id && (
                <KeyValueRow label="Import record" value={<span className="detail-id">{txn.import_record_id.slice(0, 8) + '…'}</span>} />
              )}
            </Card>
          </DetailSection>
        </div>
      )}

      <SplitDrawer
        splitId={splitDrawerOpen ? resolvedSplitId : null}
        onClose={() => setSplitDrawerOpen(false)}
      />
    </Drawer>
  )
}

export function TransactionDrawer(props: Parameters<typeof useTransactionDrawerController>[0]) {
  return <TransactionDrawerContent {...useTransactionDrawerController(props)} />
}
