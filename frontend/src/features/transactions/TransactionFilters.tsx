import type { Dispatch,SetStateAction } from 'react'
import type { TransactionType } from '../../api/transactions'
import { ClassicTransactionFilters } from '../../designs/classic/features/transactions/ClassicTransactionFilters'
import { useDesign } from '../../designs/context'

export interface FiltersState {
  type: TransactionType | ''
  account_id: string   // comma-separated
  payee_id: string     // comma-separated
  category_id: string
  tag_id: string       // comma-separated
}

type FilterOption = { id: string; name: string }

interface Props {
  pendingFilters: FiltersState
  setPendingFilters: Dispatch<SetStateAction<FiltersState>>
  activeAccounts: FilterOption[]
  activePayees: FilterOption[]
  activeCategories: FilterOption[]
  activeTags: FilterOption[]
  applyFilters: () => void
  clearFilters: () => void
}

export type TransactionFiltersProps = Props

export function TransactionFilters(props: TransactionFiltersProps) {
  const { renderers } = useDesign()
  const View = renderers?.TransactionFilters ?? ClassicTransactionFilters
  return <View {...props} />
}
