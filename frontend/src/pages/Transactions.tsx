import { TransactionDrawer } from '../components/drawers/TransactionDrawer'
import { useTransactionsPageController } from '../features/transactions/useTransactionsPageController'
import { TransactionToolbar } from '../components/transactions/TransactionToolbar'
import { TransactionSummary } from '../components/transactions/TransactionSummary'
import { TransactionTable } from '../components/transactions/TransactionTable'
import ConfirmDialog from '../ui/components/overlays/ConfirmDialog'
import { EmptyState } from '../ui/molecules/EmptyState'
import InfoDialog from '../ui/components/overlays/InfoDialog'
import { TransactionFilters as TransactionFilterPanel } from '../components/transactions/TransactionFilters'
import type { TransactionsPageModel } from '../features/transactions/useTransactionsPageController'
import { Skeleton } from '../ui/atoms/Skeleton'
import { Pagination } from '../ui/components/collections/Pagination'
import { CollectionHeader } from '../ui/templates/CollectionHeader'
import { CollectionPage } from '../ui/templates/CollectionPage'


function TransactionsContent(model: TransactionsPageModel) {
  const {
    confirmDelete,
    topRef,
    showPagination,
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
    urlPage,
    totalPages,
    setDeleteTarget,
    nextCursor,
    goPrev,
    goNext,
    deleteTarget,
    setDeleteBlockedMessage,
    deleteBlockedMessage,
  } = model

  return (
    <CollectionPage
      className="transactions-page"
      mainRef={topRef}
      header={
        <CollectionHeader
          title="Transactions"
          variant="wrap"
          actions={
            <TransactionToolbar {...model} />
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
        <div className="collection-loading">
          {[0,1,2,3].map(i => <Skeleton key={i} className="collection-loading-row" />)}
        </div>
      ) : allItems.length === 0 ? (
        <EmptyState title="No transactions yet" description="Add your first transaction to get started." />
      ) : (
        <>
          {/* Total count + inflow/outflow summary + page info */}
          <TransactionSummary {...model} />

          <TransactionTable model={model} />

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

    </CollectionPage>
  )
}


export default function Transactions() {
  const model = useTransactionsPageController()
  const { drawerTransaction, drawerSplitId, drawerSplitTitle, setDrawerTransaction, setDrawerSplitId, setDrawerSplitTitle } = model
  return (
    <>
      <TransactionsContent {...model} />
      <TransactionDrawer
        transaction={drawerTransaction}
        splitId={drawerSplitId}
        splitTitle={drawerSplitTitle}
        onClose={() => { setDrawerTransaction(null); setDrawerSplitId(null); setDrawerSplitTitle(null) }}
      />
    </>
  )
}
