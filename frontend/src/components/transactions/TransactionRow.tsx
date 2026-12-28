import type { MouseEvent } from 'react'
import type { Transaction } from '../../api/transactions'
import { TransactionActions } from './TransactionActions'
import { TransactionDescription } from './TransactionDescription'

export interface TransactionRowProps {
  transaction: Transaction
  accountName: string
  destinationName?: string
  payeeName?: string
  dateLabel: string
  amountLabel: string
  isSplitShare: boolean
  editing: boolean
  draftDescription: string
  onDescriptionChange: (value: string) => void
  onDescriptionSave: () => void
  onDescriptionCancel: () => void
  onDescriptionStart: (event: MouseEvent) => void
  onOpen: () => void
  onEdit: () => void
  onDelete: () => void
}

export function TransactionRow({
  transaction, accountName, destinationName, payeeName, dateLabel, amountLabel,
  isSplitShare, editing, draftDescription, onDescriptionChange, onDescriptionSave,
  onDescriptionCancel, onDescriptionStart, onOpen, onEdit, onDelete,
}: TransactionRowProps) {
  return (
    <tr
      role="row"
      className="transaction-row" data-type={transaction.type}
      onClick={onOpen}
    >
      <td role="cell" className="transaction-date">{dateLabel}</td>
      <td role="cell" className="transaction-description-cell" onClick={(e) => { if (window.matchMedia?.("(min-width: 768px)").matches ?? true) e.stopPropagation() }}>
        <TransactionDescription description={transaction.description} isSplit={transaction.is_split} isSplitShare={isSplitShare} editing={editing} value={draftDescription} onChange={onDescriptionChange} onSave={onDescriptionSave} onCancel={onDescriptionCancel} onStart={onDescriptionStart} />
        {payeeName && <p className="transaction-payee" data-editing={editing}>{payeeName}</p>}
      </td>
      <td role="cell" className="transaction-amount">
        {amountLabel}
      </td>
      <td role="cell" className="transaction-type">
        <span className="transaction-type-label">
          {transaction.type === 'opening_balance' ? 'Opening Balance' : transaction.type.charAt(0).toUpperCase() + transaction.type.slice(1)}
        </span>
      </td>
      <td role="cell" className="transaction-account">
        {transaction.type === 'transfer' ? (
          <span>
            {accountName}
            <span className="transaction-account-arrow">→</span>
            {destinationName ?? '—'}
          </span>
        ) : (
          accountName
        )}
        <span className="transaction-mobile-date"> · {dateLabel}</span>
      </td>
      <td role="cell" className="transaction-actions-cell" onClick={(e) => e.stopPropagation()}>
        <TransactionActions onEdit={onEdit} onDelete={onDelete} />
      </td>
    </tr>
  )
}
