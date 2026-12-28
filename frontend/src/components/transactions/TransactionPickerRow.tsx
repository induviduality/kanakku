import type { Transaction } from '../../api/transactions'
import { Input } from '../../ui/atoms/Input'
import { Money } from '../../ui/atoms/Money'

export interface TransactionPickerRowProps {
  transaction: Transaction
  accountName: string
  toAccountName?: string
  payeeName?: string
  isSelected: boolean
  onClick: () => void
  showCheckbox: boolean
}

export function TransactionPickerRow({
  transaction,
  accountName,
  toAccountName,
  payeeName,
  isSelected,
  onClick,
  showCheckbox,
}: TransactionPickerRowProps) {
  const date = new Date(transaction.transacted_at).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
  })
  let sourceDest: string
  if (transaction.type === 'transfer' && toAccountName) {
    sourceDest = `${accountName} → ${toAccountName}`
  } else if (transaction.type === 'income') {
    sourceDest = payeeName ? `${payeeName} → ${accountName}` : accountName
  } else {
    // expense and opening_balance
    sourceDest = payeeName ? `${accountName} → ${payeeName}` : accountName
  }

  return (
    <div
      role="option"
      aria-selected={isSelected}
      onClick={onClick}
      className="transaction-picker-row"
    >
      {showCheckbox && (
        <Input variant="unstyled"
          type="checkbox"
          checked={isSelected}
          onChange={() => {}}
          onClick={(e) => e.stopPropagation()}
          className="transaction-picker-checkbox"
          tabIndex={-1}
        />
      )}
      <div className="transaction-picker-row-body">
        <div className="transaction-picker-row-line">
          <span className="transaction-picker-date">{date}</span>
          <span className="transaction-picker-description">
            {transaction.description ?? '—'}
          </span>
          <Money className="transaction-picker-amount" prefix="₹" value={parseFloat(transaction.amount)} format={{ minimumFractionDigits: 2 }} />
        </div>
        <p className="transaction-picker-account">{sourceDest}</p>
      </div>
    </div>
  )
}
