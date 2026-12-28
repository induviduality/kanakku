import { useTransactionPickerController } from '../../features/transactions/useTransactionPickerController'
import { TransactionPickerRow } from './TransactionPickerRow'
import type { TransactionPickerModel } from '../../features/transactions/useTransactionPickerController'
import { Button } from '../../ui/atoms/Button'
import { Input } from '../../ui/atoms/Input'

export function TransactionPicker(props: Parameters<typeof useTransactionPickerController>[0]) {
  const model = useTransactionPickerController(props)

  return <TransactionPickerContent {...model} />
}

export type { TransactionPickerProps } from '../../features/transactions/useTransactionPickerController'

function TransactionPickerContent({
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
    <div className={`transaction-picker ${className}`}>
      <div className="transaction-picker-search">
        <Input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className="transaction-picker-input"
        />
      </div>

      {statusLabel && (
        <p className="transaction-picker-status">{statusLabel}</p>
      )}

      {isFetching && (
        <div className="transaction-picker-loading">
          <span className="transaction-picker-spinner" />
          {tier === 'all' ? 'Searching all transactions…' : 'Searching last year…'}
        </div>
      )}

      <div className="transaction-picker-results">
        {activeItems.map((t) => (
          <TransactionPickerRow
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
          <div className="transaction-picker-search-all">
            <p className="transaction-picker-message">No results in the last year.</p>
            <Button variant="unstyled"
              type="button"
              onClick={() => setTier('all')}
              className="transaction-picker-extend"
            >
              Search all transactions
            </Button>
          </div>
        )}

        {tier === 'all' && !tier3Fetching && tier3Data && tier3Items.length === 0 && (
          <p className="transaction-picker-empty">No results found.</p>
        )}

        {!debouncedQuery && activeItems.length === 0 && !isFetching && tier1Data && (
          <p className="transaction-picker-empty">
            No {type} transactions in the last 3 months.
          </p>
        )}
      </div>
    </div>
  )
}
