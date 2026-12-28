import type { TransactionsPageModel } from '../../features/transactions/useTransactionsPageController'

export function TransactionSummary({ total, totalInflow, totalOutflow, hasDateFilter, openingBalance, closingBalance, showPagination, urlPage, totalPages }: Pick<TransactionsPageModel, 'total' | 'totalInflow' | 'totalOutflow' | 'hasDateFilter' | 'openingBalance' | 'closingBalance' | 'showPagination' | 'urlPage' | 'totalPages'>) {
  return (
    <div className="transaction-summary">
      <div className="transaction-summary-values">
        <span>{total.toLocaleString()} transaction{total !== 1 ? 's' : ''}</span>
        {(totalInflow > 0 || totalOutflow > 0) && (
          <>
            <span className="summary-inflow">+{totalInflow.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
            <span className="summary-outflow">−{totalOutflow.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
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
  )
}
