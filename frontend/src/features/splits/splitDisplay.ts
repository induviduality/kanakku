import type { Split, SplitShare } from '../../api/splits'
import { formatMoneyAmount } from '../../lib/money'
import { toIsoDate } from '../../lib/period'

export function isUnsettled(split: Split): boolean {
  return split.shares.some(share => share.payee_id !== null && share.status === 'pending')
}

/** Pending debt remains visible in every period; resolved bundles match every expense date. */
export function isSplitInPeriod(split: Split, start: string, end: string): boolean {
  return isUnsettled(split) || split.expense_dates.some(date => {
    const iso = toIsoDate(new Date(date))
    return iso >= start && iso <= end
  })
}

export function shareAmounts(share: SplitShare) {
  const paid = parseFloat(share.paid_amount)
  const forgiven = parseFloat(share.forgiven_amount)
  const total = parseFloat(share.amount)
  const remaining = Math.max(0, total - paid - forgiven)
  return { paid, forgiven, total, remaining, isResolved: remaining <= 0, hasActivity: paid > 0 || forgiven > 0 }
}

export function formatSplitAmount(amount: string | number): string {
  return formatMoneyAmount(parseFloat(String(amount)), { minimumFractionDigits: 0, maximumFractionDigits: 2 })
}
