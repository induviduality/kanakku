import type { BudgetTransactionItem } from '../../api/budgets'
import type { Transaction, TransactionType } from '../../api/transactions'

export function toTransaction(item: BudgetTransactionItem): Transaction {
  return {
    ...item,
    user_id: '',
    type: item.type as TransactionType,
    notes: null,
    external_ref: null,
    payment_method_id: null,
    payment_method_name: null,
    to_account_id: null,
    to_amount: null,
    to_currency: null,
    subscription_id: null,
    import_record_id: null,
    split_id: null,
    is_split: false,
    spending_classification: null,
    piggy_bank_id: null,
    tag_ids: [],
    budget_ids: [],
    created_at: item.transacted_at,
    updated_at: item.transacted_at,
    deleted_at: null,
  }
}
