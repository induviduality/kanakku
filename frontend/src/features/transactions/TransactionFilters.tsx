import type { Dispatch, SetStateAction } from 'react'
import type { TransactionType } from '../../api/transactions'
import { MultiSelect } from '../../ui/components/collections/MultiSelect'
import { FormField } from '../../ui/molecules/FormField'
import { Select } from '../../ui/atoms/Select'
import { Button } from '../../ui/atoms/Button'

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

export function TransactionFilters({ pendingFilters, setPendingFilters, activeAccounts, activePayees, activeCategories, activeTags, applyFilters, clearFilters }: Props) {
  const pendingAccountIds = pendingFilters.account_id ? pendingFilters.account_id.split(',').filter(Boolean) : []
  const pendingPayeeIds = pendingFilters.payee_id ? pendingFilters.payee_id.split(',').filter(Boolean) : []
  const pendingTagIds = pendingFilters.tag_id ? pendingFilters.tag_id.split(',').filter(Boolean) : []

  return (
    <div className="mb-4 rounded-lg border border-gray-200 bg-gray-50 p-4 space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
        <FormField label="Type" labelVariant="compact">
          <Select variant="unstyled"
            value={pendingFilters.type}
            onChange={(e) => setPendingFilters((f) => ({ ...f, type: e.target.value as TransactionType | '' }))}
            className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm"
            aria-label="Filter by type"
          >
            <option value="">All types</option>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
            <option value="transfer">Transfer</option>
          </Select>
        </FormField>
    
        <FormField label="Account" labelVariant="compact">
          <MultiSelect
            label="accounts"
            options={activeAccounts.map((a) => ({ id: a.id, name: a.name }))}
            selected={pendingAccountIds}
            onChange={(ids) => setPendingFilters((f) => ({ ...f, account_id: ids.join(',') }))}
          />
        </FormField>
    
        <FormField label="Payee" labelVariant="compact">
          <MultiSelect
            label="payees"
            options={activePayees.map((p) => ({ id: p.id, name: p.name }))}
            selected={pendingPayeeIds}
            onChange={(ids) => setPendingFilters((f) => ({ ...f, payee_id: ids.join(',') }))}
          />
        </FormField>
    
        <FormField label="Category" labelVariant="compact">
          <Select variant="unstyled"
            value={pendingFilters.category_id}
            onChange={(e) => setPendingFilters((f) => ({ ...f, category_id: e.target.value }))}
            className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm"
            aria-label="Filter by category"
          >
            <option value="">All categories</option>
            {activeCategories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </Select>
        </FormField>
    
        <FormField label="Tag" labelVariant="compact">
          <MultiSelect
            label="tags"
            options={activeTags.map((t) => ({ id: t.id, name: t.name }))}
            selected={pendingTagIds}
            onChange={(ids) => setPendingFilters((f) => ({ ...f, tag_id: ids.join(',') }))}
          />
        </FormField>
      </div>
    
      <div className="flex gap-2 pt-1">
        <Button variant="unstyled"
          onClick={applyFilters}
          className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Apply
        </Button>
        <Button variant="unstyled"
          onClick={clearFilters}
          className="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50"
        >
          Clear
        </Button>
      </div>
    </div>
  )
}
