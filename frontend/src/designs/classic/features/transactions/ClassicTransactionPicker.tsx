import { TransactionRow } from '../../../../features/transactions/TransactionRow'
import type { TransactionPickerModel } from '../../../../features/transactions/useTransactionPickerController'
import { Button } from '../../../../ui/atoms/Button'
import { Input } from '../../../../ui/atoms/Input'

export function ClassicTransactionPicker({
  className,
  query,
  setQuery,
  placeholder,
  statusLabel,
  isFetching,
  tier,
  activeItems,
  accountMap,
  payeeMap,
  selectedIds,
  handleSelect,
  multiple,
  showSearchAllButton,
  setTier,
  tier3Fetching,
  tier3Data,
  tier3Items,
  debouncedQuery,
  tier1Data,
  type,
}: TransactionPickerModel) {

  return (
    <div className={`rounded-lg border border-border bg-surface overflow-hidden ${className}`}>
      <div className="px-2 pt-2 pb-1">
        <Input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className="text-sm w-full"
        />
      </div>

      {statusLabel && (
        <p className="px-3 py-1 text-xs text-fg-faint">{statusLabel}</p>
      )}

      {isFetching && (
        <div className="flex items-center gap-2 px-3 py-2 text-xs text-fg-muted">
          <span className="w-3 h-3 border border-fg-muted border-t-transparent rounded-full animate-spin" />
          {tier === 'all' ? 'Searching all transactions…' : 'Searching last year…'}
        </div>
      )}

      <div className="max-h-64 overflow-y-auto py-1">
        {activeItems.map((t) => (
          <TransactionRow
            key={t.id}
            transaction={t}
            accountName={accountMap[t.account_id] ?? t.account_id.slice(0, 8)}
            toAccountName={
              t.to_account_id ? (accountMap[t.to_account_id] ?? undefined) : undefined
            }
            payeeName={t.payee_id ? (payeeMap[t.payee_id] ?? undefined) : undefined}
            isSelected={selectedIds.includes(t.id)}
            onClick={() => handleSelect(t)}
            showCheckbox={multiple}
          />
        ))}

        {showSearchAllButton && (
          <div className="px-3 py-3 text-center space-y-1">
            <p className="text-xs text-fg-muted">No results in the last year.</p>
            <Button variant="unstyled"
              type="button"
              onClick={() => setTier('all')}
              className="text-xs text-accent hover:underline"
            >
              Search all transactions
            </Button>
          </div>
        )}

        {tier === 'all' && !tier3Fetching && tier3Data && tier3Items.length === 0 && (
          <p className="px-3 py-3 text-center text-xs text-fg-muted">No results found.</p>
        )}

        {!debouncedQuery && activeItems.length === 0 && !isFetching && tier1Data && (
          <p className="px-3 py-3 text-center text-xs text-fg-muted">
            No {type} transactions in the last 3 months.
          </p>
        )}
      </div>
    </div>
  )
}
