import { ResponsiveTable } from '../../ui/components/collections/ResponsiveTable'
import type { TransactionsPageModel } from '../../features/transactions/useTransactionsPageController'
import { TransactionRow } from './TransactionRow'

type TransactionTableModel = Pick<TransactionsPageModel,
  'allItems' | 'accounts' | 'payees' | 'splitsBySettlementTxnId' | 'openDrawer' |
  'formatDate' | 'editingDescId' | 'editingDescValue' | 'setEditingDescValue' |
  'saveEditDesc' | 'cancelEditDesc' | 'startEditDesc' | 'formatAmount' |
  'navigate' | 'setDeleteTarget'
>

export function TransactionTable({ model }: { model: TransactionTableModel }) {
  return (
    <ResponsiveTable columns={[
      { key: 'date', label: 'Date' },
      { key: 'description', label: 'Description / Payee' },
      { key: 'amount', label: 'Amount', align: 'end' },
      { key: 'type', label: 'Type' },
      { key: 'account', label: 'Account' },
      { key: 'actions', label: 'Actions', width: 'actions' },
    ]}>
      {model.allItems.map(transaction => (
        <TransactionRow
          key={transaction.id}
          transaction={transaction}
          accountName={model.accounts.find(account => account.id === transaction.account_id)?.name ?? '—'}
          destinationName={model.accounts.find(account => account.id === transaction.to_account_id)?.name}
          payeeName={model.payees.find(payee => payee.id === transaction.payee_id)?.name}
          dateLabel={model.formatDate(transaction.transacted_at)}
          amountLabel={model.formatAmount(transaction)}
          isSplitShare={model.splitsBySettlementTxnId.has(transaction.id)}
          editing={model.editingDescId === transaction.id}
          draftDescription={model.editingDescValue}
          onDescriptionChange={model.setEditingDescValue}
          onDescriptionSave={() => model.saveEditDesc(transaction)}
          onDescriptionCancel={model.cancelEditDesc}
          onDescriptionStart={event => model.startEditDesc(transaction, event)}
          onOpen={() => model.openDrawer(transaction)}
          onEdit={() => model.navigate({ to: '/transactions/new', search: { editId: transaction.id } })}
          onDelete={() => model.setDeleteTarget(transaction)}
        />
      ))}
    </ResponsiveTable>
  )
}
