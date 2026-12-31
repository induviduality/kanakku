import type { TransactionsPageModel } from '../../features/transactions/useTransactionsPageController'
import { Button } from '../../ui/atoms/Button'
import { Select } from '../../ui/atoms/Select'

export function TransactionToolbar({ urlSortBy, changeSort, urlSortDir, showPagination, urlPageSize, changePageSize, PAGE_SIZE_OPTIONS, setShowFilters, hasActiveFilters, navigate }: Pick<TransactionsPageModel, 'urlSortBy' | 'changeSort' | 'urlSortDir' | 'showPagination' | 'urlPageSize' | 'changePageSize' | 'PAGE_SIZE_OPTIONS' | 'setShowFilters' | 'hasActiveFilters' | 'navigate'>) {
  return (
    <div className="transaction-toolbar">
      {/* Sort controls */}
      <div className="sort-controls">
        <Select variant="unstyled"
          value={urlSortBy}
          onChange={(e) => changeSort(e.target.value, urlSortDir)}
          className="toolbar-select"
          aria-label="Sort by"
        >
          <option value="transacted_at">Sort: Date</option>
          <option value="amount">Sort: Amount</option>
        </Select>
        <Button variant="unstyled"
          onClick={() => changeSort(urlSortBy, urlSortDir === 'desc' ? 'asc' : 'desc')}
          className="toolbar-sort-direction"
          title={urlSortDir === 'desc' ? 'Descending — click to sort ascending' : 'Ascending — click to sort descending'}
          aria-label={urlSortDir === 'desc' ? 'Sort descending' : 'Sort ascending'}
        >
          {urlSortDir === 'desc' ? '↓' : '↑'}
        </Button>
      </div>

      {showPagination && (
        <Select variant="unstyled"
          value={urlPageSize}
          onChange={(e) => changePageSize(Number(e.target.value))}
          className="toolbar-select"
          aria-label="Rows per page"
        >
          {PAGE_SIZE_OPTIONS.map((n) => (
            <option key={n} value={n}>{n} per page</option>
          ))}
        </Select>
      )}

      <Button variant="unstyled"
        onClick={() => setShowFilters((v) => !v)}
        className="filter-toggle" data-active={hasActiveFilters}
        aria-label="Toggle filters"
      >
        {hasActiveFilters ? '⚙ Filters (active)' : '⚙ Filters'}
      </Button>
      <Button variant="unstyled"
        onClick={() => navigate({ to: '/transactions/new' })}
        className="toolbar-create"
      >
        + New
      </Button>
    </div>
  )
}
