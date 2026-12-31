import { ProgressBar } from '../ui/atoms/ProgressBar'
import { TransactionDrawer } from '../components/drawers/TransactionDrawer'
import { useBudgetDetailPageController } from '../features/budgets/useBudgetDetailPageController'
import { Link } from '@tanstack/react-router'
import { BudgetTransactionList } from '../components/budgets/BudgetTransactionList'
import type { BudgetDetailPageModel } from '../features/budgets/useBudgetDetailPageController'
import { DetailPage } from '../ui/templates/DetailPage'

export default function BudgetDetail() {
  const model = useBudgetDetailPageController()

  const { selectedTxn, setSelectedTxn } = model
  return (
    <>
      <BudgetDetailPageContent {...model} />
      {!model.budgetLoading && !!model.budget && (
        <TransactionDrawer transaction={selectedTxn} onClose={() => setSelectedTxn(null)} />
      )}
    </>
  )
}

function BudgetDetailPageContent({
  spent,
  total,
  pct,
  budgetLoading,
  budget,
  txnsData,
  txnsLoading,
  setSelectedTxn,
}: BudgetDetailPageModel) {

  if (budgetLoading) {
    return <p className="budget-detail-text">Loading budget…</p>
  }
  if (!budget) {
    return <p className="budget-detail-text-danger">Budget not found.</p>
  }

  const tone = pct >= 90 ? 'negative' : pct >= 70 ? 'warning' : 'positive'

  return (
    <DetailPage
      className="collection-page-standard"
      back={
        <div className="budget-detail-row">
          <Link to="/budgets" className="action-link">
            ← Budgets
          </Link>
        </div>
      }
      heading={
        <>
          <h1 className="budget-detail-heading">{budget.name}</h1>
          <p className="budget-detail-text-muted">
            {budget.type === 'recurring' ? `Recurring${budget.period ? ` · ${budget.period}` : ''}` : 'Ad-hoc'}
            {budget.start_date && ` · From ${budget.start_date}`}
            {budget.end_date && ` to ${budget.end_date}`}
          </p>
        </>
      }
    >

      {/* Progress */}
      <div className="budget-detail-panel">
        <div className="budget-detail-heading-row">
          <span>Spent</span>
          <span>
            ₹{spent.toLocaleString('en-IN')} / ₹{total.toLocaleString('en-IN')}
          </span>
        </div>
        <ProgressBar percent={pct} label="spending progress" tone={tone} variant="detail" />
        <p className="budget-detail-caption">{pct.toFixed(0)}% used</p>
      </div>

      {/* Transactions */}
      <h2 className="budget-detail-transactions">Transactions</h2>
      {txnsLoading ? (
        <p className="budget-detail-transactions-empty">Loading transactions…</p>
      ) : !txnsData || txnsData.items.length === 0 ? (
        <p className="budget-detail-transactions-empty">No transactions linked to this budget.</p>
      ) : (
        <BudgetTransactionList items={txnsData.items} onSelect={setSelectedTxn} />
      )}

    </DetailPage>
  )
}
