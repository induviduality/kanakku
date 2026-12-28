import type { TransactionType } from '../../api/transactions'

export interface FiltersState {
  type: TransactionType | ''
  account_id: string   // comma-separated
  payee_id: string     // comma-separated
  category_id: string
  tag_id: string       // comma-separated
}
