import {
type TransactionType
} from '../../../api/transactions'
import ConfirmDialog from '../../../components/ConfirmDialog'
import { EmptyState } from '../../../components/EmptyState'
import InfoDialog from '../../../components/InfoDialog'
import { TransactionDrawer } from '../../../components/drawers/TransactionDrawer'
import { TransactionActions } from '../../../features/transactions/TransactionActions'
import { TransactionDescription } from '../../../features/transactions/TransactionDescription'
import { TransactionFilters as TransactionFilterPanel } from '../../../features/transactions/TransactionFilters'
import type { TransactionsPageModel } from '../../../features/transactions/useTransactionsPageController'
import { Button } from '../../../ui/atoms/Button'
import { Select } from '../../../ui/atoms/Select'
import { Pagination } from '../../../ui/components/collections/Pagination'
import { CollectionHeader } from '../../../ui/templates/CollectionHeader'
import { CollectionPage } from '../../../ui/templates/CollectionPage'

const TYPE_COLORS: Record<TransactionType, string> = {
  expense:         'text-red-600',
  income:          'text-green-600',
  transfer:        'text-blue-600',
  opening_balance: 'text-accent',
}

export function ClassicTransactionsPage({
  confirmDelete,
  topRef,
  urlSortBy,
  changeSort,
  urlSortDir,
  showPagination,
  urlPageSize,
  changePageSize,
  PAGE_SIZE_OPTIONS,
  setShowFilters,
  hasActiveFilters,
  navigate,
  showFilters,
  pendingFilters,
  setPendingFilters,
  activeAccounts,
  activePayees,
  activeCategories,
  activeTags,
  applyFilters,
  clearFilters,
  isLoading,
  allItems,
  total,
  totalInflow,
  totalOutflow,
  hasDateFilter,
  openingBalance,
  closingBalance,
  urlPage,
  totalPages,
  accounts,
  payees,
  splitsBySettlementTxnId,
  openDrawer,
  formatDate,
  editingDescId,
  editingDescValue,
  setEditingDescValue,
  saveEditDesc,
  cancelEditDesc,
  startEditDesc,
  formatAmount,
  setDeleteTarget,
  nextCursor,
  goPrev,
  goNext,
  deleteTarget,
  setDeleteBlockedMessage,
  deleteBlockedMessage,
  drawerTransaction,
  drawerSplitId,
  drawerSplitTitle,
  setDrawerTransaction,
  setDrawerSplitId,
  setDrawerSplitTitle,
}: TransactionsPageModel) {

  return (
    <CollectionPage
      className="p-4 md:p-6 max-w-5xl mx-auto"
      mainRef={topRef}
      header={
        <CollectionHeader
          title="Transactions"
          variant="wrap"
          actions={
            <div className="flex flex-wrap gap-2 items-center">
              {/* Sort controls */}
              <div className="flex items-center gap-1">
                <Select variant="unstyled"
                  value={urlSortBy}
                  onChange={(e) => changeSort(e.target.value, urlSortDir)}
                  className="rounded border border-gray-300 px-2 py-2 text-sm text-gray-700 bg-white"
                  aria-label="Sort by"
                >
                  <option value="transacted_at">Sort: Date</option>
                  <option value="amount">Sort: Amount</option>
                </Select>
                <Button variant="unstyled"
                  onClick={() => changeSort(urlSortBy, urlSortDir === 'desc' ? 'asc' : 'desc')}
                  className="rounded border border-gray-300 px-2.5 py-2 text-sm text-gray-700 bg-white hover:bg-gray-50"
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
                  className="rounded border border-gray-300 px-2 py-2 text-sm text-gray-700 bg-white"
                  aria-label="Rows per page"
                >
                  {PAGE_SIZE_OPTIONS.map((n) => (
                    <option key={n} value={n}>{n} per page</option>
                  ))}
                </Select>
              )}

              <Button variant="unstyled"
                onClick={() => setShowFilters((v) => !v)}
                className={`rounded-md px-3 py-2 text-sm font-medium border ${hasActiveFilters ? 'bg-indigo-50 border-indigo-400 text-indigo-700' : 'border-gray-300 text-gray-700 hover:bg-gray-50'}`}
                aria-label="Toggle filters"
              >
                {hasActiveFilters ? '⚙ Filters (active)' : '⚙ Filters'}
              </Button>
              <Button variant="unstyled"
                onClick={() => navigate({ to: '/transactions/new' })}
                className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                + New
              </Button>
            </div>
          }
        />
      }
    >

      {/* Filter panel */}
      {showFilters && (
        <TransactionFilterPanel pendingFilters={pendingFilters} setPendingFilters={setPendingFilters} activeAccounts={activeAccounts} activePayees={activePayees} activeCategories={activeCategories} activeTags={activeTags} applyFilters={applyFilters} clearFilters={clearFilters} />
      )}

      {/* Loading */}
      {isLoading ? (
        <div className="space-y-3 py-4">
          {[0,1,2,3].map(i => <div key={i} className="h-14 animate-pulse bg-surface-2 rounded-lg" />)}
        </div>
      ) : allItems.length === 0 ? (
        <EmptyState title="No transactions yet" description="Add your first transaction to get started." />
      ) : (
        <>
          {/* Total count + inflow/outflow summary + page info */}
          <div className="mb-2 flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center gap-3">
              <span>{total.toLocaleString()} transaction{total !== 1 ? 's' : ''}</span>
              {(totalInflow > 0 || totalOutflow > 0) && (
                <>
                  <span className="text-green-600">+{totalInflow.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  <span className="text-red-600">−{totalOutflow.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </>
              )}
              {hasDateFilter && (
                <>
                  <span>Opening: {openingBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  <span>Closing: {closingBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </>
              )}
            </div>
            {showPagination && <span>Page {urlPage} of {totalPages}</span>}
          </div>

          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto rounded-xl border border-border bg-surface-1 shadow-sm">
            <table className="w-full text-sm">
              <thead className="bg-surface-2/80 border-b border-border">
                <tr>

                  <th className="px-3 py-2 text-left font-medium text-fg-faint">Date</th>
                  <th className="px-3 py-2 text-left font-medium text-fg-faint">Description / Payee</th>
                  <th className="px-3 py-2 text-right font-medium text-fg-faint">Amount</th>
                  <th className="px-3 py-2 text-left font-medium text-fg-faint">Type</th>
                  <th className="px-3 py-2 text-left font-medium text-fg-faint">Account</th>
                  <th className="px-3 py-2 text-left font-medium text-fg-faint w-32">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {allItems.map((t) => {
                  const acc = accounts.find((a) => a.id === t.account_id)
                  const payee = payees.find((p) => p.id === t.payee_id)
                  const isSplitShare = splitsBySettlementTxnId.has(t.id)
                  return (
                    <tr
                      key={t.id}
                      className="hover:bg-surface-2/50 cursor-pointer"
                      onClick={() => openDrawer(t)}
                    >

                      <td className="px-3 py-2 text-gray-500 whitespace-nowrap">{formatDate(t.transacted_at)}</td>
                      <td className="px-3 py-2" onClick={(e) => e.stopPropagation()}>
                        <TransactionDescription description={t.description} isSplit={t.is_split} isSplitShare={isSplitShare} editing={editingDescId === t.id} value={editingDescValue} onChange={setEditingDescValue} onSave={() => saveEditDesc(t)} onCancel={cancelEditDesc} onStart={e => startEditDesc(t, e)} />
                        {editingDescId !== t.id && payee && <p className="text-xs text-fg-faint">{payee.name}</p>}
                      </td>
                      <td className={`px-3 py-2 text-right font-medium whitespace-nowrap ${TYPE_COLORS[t.type]}`}>
                        {formatAmount(t)}
                      </td>
                      <td className="px-3 py-2">
                        <span className={`text-xs font-medium ${TYPE_COLORS[t.type]}`}>
                          {t.type === 'opening_balance' ? 'Opening Balance' : t.type.charAt(0).toUpperCase() + t.type.slice(1)}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-sm text-fg-muted">
                        {t.type === 'transfer' ? (
                          <span>
                            {acc?.name ?? '—'}
                            <span className="text-fg-faint mx-1">→</span>
                            {accounts.find(a => a.id === t.to_account_id)?.name ?? '—'}
                          </span>
                        ) : (
                          acc?.name ?? '—'
                        )}
                      </td>
                      <td className="px-3 py-2" onClick={(e) => e.stopPropagation()}>
                        <TransactionActions onEdit={() => navigate({ to: '/transactions/new', search: { editId: t.id } })} onDelete={() => setDeleteTarget(t)} />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-2">
            {allItems.map((t) => {
              const acc = accounts.find((a) => a.id === t.account_id)
              const payee = payees.find((p) => p.id === t.payee_id)
              const isSplitShare = splitsBySettlementTxnId.has(t.id)
              return (
                <div
                  key={`mobile-${t.id}`}
                  className="rounded-lg border border-gray-200 bg-white overflow-hidden cursor-pointer"
                  onClick={() => openDrawer(t)}
                >
                  <div className="p-3 flex gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start">
                        <div className="min-w-0 flex-1">
                          <TransactionDescription mobile description={t.description} isSplit={t.is_split} isSplitShare={isSplitShare} editing={editingDescId === t.id} value={editingDescValue} onChange={setEditingDescValue} onSave={() => saveEditDesc(t)} onCancel={cancelEditDesc} onStart={e => startEditDesc(t, e)} />
                          {payee && <p className="text-xs text-fg-faint">{payee.name}</p>}
                          <p className="text-xs text-fg-faint">
                            {t.type === 'transfer'
                              ? `${acc?.name ?? '—'} → ${accounts.find(a => a.id === t.to_account_id)?.name ?? '—'}`
                              : acc?.name ?? '—'
                            } · {formatDate(t.transacted_at)}
                          </p>
                        </div>
                        <p className={`font-semibold whitespace-nowrap ml-2 ${TYPE_COLORS[t.type]}`}>
                          {formatAmount(t)}
                        </p>
                      </div>
                      <TransactionActions mobile onEdit={() => navigate({ to: '/transactions/new', search: { editId: t.id } })} onDelete={() => setDeleteTarget(t)} />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Pagination */}
          {showPagination && (
            <Pagination page={urlPage} totalPages={totalPages} hasPrevious={urlPage > 1} hasNext={!!nextCursor} onPrevious={goPrev} onNext={goNext} />
          )}
        </>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete transaction"
        description={`Delete this transaction? This can be undone within 30 days.`}
        confirmLabel="Delete"
        isDestructive
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <InfoDialog
        open={!!deleteBlockedMessage}
        title="Can't delete transaction"
        description={deleteBlockedMessage ?? ''}
        onClose={() => setDeleteBlockedMessage(null)}
      />

      <TransactionDrawer
        transaction={drawerTransaction}
        splitId={drawerSplitId}
        splitTitle={drawerSplitTitle}
        onClose={() => { setDrawerTransaction(null); setDrawerSplitId(null); setDrawerSplitTitle(null) }}
      />
    </CollectionPage>
  )
}
