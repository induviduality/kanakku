import type { Dispatch,SetStateAction } from 'react'
import type { FiltersState } from '../../features/transactions/filterState'
import type { TransactionType } from '../../api/transactions'
import { Button } from '../../ui/atoms/Button'
import { Select } from '../../ui/atoms/Select'
import { MultiSelect } from '../../ui/components/collections/MultiSelect'
import { FormField } from '../../ui/molecules/FormField'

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

export function TransactionFilters({ pendingFilters, setPendingFilters, activeAccounts, activePayees, activeCategories, activeTags, applyFilters, clearFilters }: TransactionFiltersProps) {
  const pendingAccountIds = pendingFilters.account_id ? pendingFilters.account_id.split(',').filter(Boolean) : []
  const pendingPayeeIds = pendingFilters.payee_id ? pendingFilters.payee_id.split(',').filter(Boolean) : []
  const pendingTagIds = pendingFilters.tag_id ? pendingFilters.tag_id.split(',').filter(Boolean) : []

  return (
    <div className="filter-panel">
      <div className="filter-fields">
        <FormField label="Type" labelVariant="compact">
          <Select variant="unstyled"
            value={pendingFilters.type}
            onChange={(e) => setPendingFilters((f) => ({ ...f, type: e.target.value as TransactionType | '' }))}
            className="filter-select"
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
            className="filter-select"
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

      <div className="filter-actions">
        <Button variant="unstyled"
          onClick={applyFilters}
          className="filter-apply"
        >
          Apply
        </Button>
        <Button variant="unstyled"
          onClick={clearFilters}
          className="filter-clear"
        >
          Clear
        </Button>
      </div>
    </div>
  )
}
