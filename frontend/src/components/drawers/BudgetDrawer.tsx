import { Card } from '../../ui/components/Card'
import { useBudgetDrawerController } from '../../features/budgets/useBudgetDrawerController'
import { Link } from '@tanstack/react-router'
import { ArrowRight, Calendar, Clock } from 'lucide-react'
import { Drawer } from '../../ui/components/overlays/Drawer'
import { TransactionDrawer } from './TransactionDrawer'
import { BudgetTransactionList } from '../budgets/BudgetTransactionList'
import type { BudgetDrawerModel } from '../../features/budgets/useBudgetDrawerController'
import { rruleLabel } from '../../lib/rrule'
import { ProgressRing } from '../../ui/atoms/ProgressRing'

export function BudgetDrawer(props: Parameters<typeof useBudgetDrawerController>[0]) {
  const model = useBudgetDrawerController(props)

  return <BudgetDrawerContent {...model} />
}

function fmtLong(dateStr: string | null | undefined): string {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

function fmtShort(dateStr: string | undefined): string {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })
}

function RingProgress({ pct }: { pct: number }) {
  const clamped = Math.min(pct, 100)
  return (
    <div className="ring-progress-content">
      <ProgressRing pct={pct} variant="budget" />
      <div className="ring-progress-row">
        <span className="numeric-text ring-progress-text">{clamped.toFixed(0)}%</span>
        <span className="ring-progress-caption">used</span>
      </div>
    </div>
  )
}

function BudgetDrawerContent({
  budgetId,
  onClose,
  budget,
  isLoading,
  pct,
  spent,
  total,
  overBudget,
  remaining,
  dashboardParams,
  txnsData,
  txnsLoading,
  setSelectedTxn,
  selectedTxn,
}: BudgetDrawerModel) {

  return (
    <>
      <Drawer open={!!budgetId} onClose={onClose} title={budget?.name ?? 'Budget'}>
        {isLoading ? (
          <div className="drawer-list-content">
            {[0, 1, 2].map(i => <div key={i} className="loading-row" />)}
          </div>
        ) : budget ? (
          <div className="budget-drawer-stack">

            {/* ── Hero: circular ring + spend info ── */}
            <Card className="budget-drawer-row">
              <RingProgress pct={pct} />
              <div className="budget-drawer-row-layout">
                <div>
                  <p className="budget-drawer-caption">
                    Spent this period
                  </p>
                  <p className="numeric-text budget-drawer-text">
                    ₹{spent.toLocaleString('en-IN')}
                  </p>
                  <p className="numeric-text budget-drawer-text-layout">
                    of ₹{total.toLocaleString('en-IN')}
                  </p>
                </div>
                <span className={`badge ${overBudget ? "badge-negative" : remaining === 0 && total > 0 ? "badge-warning" : "badge-positive"}`}>
                  {overBudget
                    ? `₹${(spent - total).toLocaleString('en-IN')} over budget`
                    : `₹${remaining.toLocaleString('en-IN')} remaining`}
                </span>
              </div>
            </Card>

            {/* ── Period + Created ── */}
            <div className="form-field-grid">
              <Card className="budget-drawer-content">
                <div className="budget-drawer-row-centered">
                  <Calendar className="budget-drawer-icon" />
                  <span className="budget-drawer-caption-muted-strong">
                    Period
                  </span>
                </div>
                <p className="budget-drawer-text-strong">
                  {fmtShort(dashboardParams.start_date)}
                  {' – '}
                  {fmtShort(dashboardParams.end_date)}
                </p>
              </Card>

              <Card className="budget-drawer-content">
                <div className="budget-drawer-row-centered">
                  <Clock className="budget-drawer-icon-fixed" />
                  <span className="budget-drawer-caption-muted-strong">
                    Created
                  </span>
                </div>
                <p className="budget-drawer-text-strong">
                  {fmtLong(budget.created_at)}
                </p>
              </Card>
            </div>

            {/* ── Budget details ── */}
            <Card className="budget-drawer-scroll-area">
              <div className="budget-drawer-heading-row">
                <span className="muted-caption">Type</span>
                <span className={`badge ${budget.type === 'recurring' ? "badge-accent" : "badge-neutral"}`}>
                  {budget.type === 'recurring' ? 'Recurring' : 'Ad-hoc'}
                </span>
              </div>
              {budget.recurrence_rule && (
                <div className="budget-drawer-heading-row">
                  <span className="muted-caption">Schedule</span>
                  <span className="foreground-body">{rruleLabel(budget.recurrence_rule)}</span>
                </div>
              )}
              {budget.end_date && (
                <div className="budget-drawer-heading-row">
                  <span className="muted-caption">Ends on</span>
                  <span className="foreground-body">{fmtLong(budget.end_date)}</span>
                </div>
              )}
              <div className="budget-drawer-heading-row-centered">
                <span className="muted-caption">Budget amount</span>
                <span className="numeric-text small-heading">
                  ₹{total.toLocaleString('en-IN')}
                </span>
              </div>
            </Card>

            {/* ── Transactions ── */}
            <div>
              <p className="detail-section-label">
                Transactions{txnsData ? ` (${txnsData.items.length})` : ''}
              </p>
              {txnsLoading ? (
                <div className="budget-drawer-loading" />
              ) : !txnsData || txnsData.items.length === 0 ? (
                <Card className="budget-drawer-text-center">
                  <p className="faint-caption">No transactions in this period.</p>
                </Card>
              ) : (
                <BudgetTransactionList items={txnsData.items} onSelect={setSelectedTxn} variant="drawer" />
              )}
            </div>

            {/* ── View full details button ── */}
            <Link
              to="/budgets/$budgetId"
              params={{ budgetId: budget.id }}
              onClick={onClose}
              className="budget-drawer-view-full-budget-details"
            >
              View full budget details
              <ArrowRight className="icon-standard" />
            </Link>

          </div>
        ) : (
          <p className="budget-drawer-text-danger">Budget not found.</p>
        )}
      </Drawer>

      <TransactionDrawer transaction={selectedTxn} onClose={() => setSelectedTxn(null)} />
    </>
  )
}
