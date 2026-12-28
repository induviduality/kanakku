import type { CashFlowAccountBucket } from '../../api/dashboard'

export interface CashFlowChartProps {
  byAccount: CashFlowAccountBucket[]
  periodStart: string  // "YYYY-MM-DD"
  periodEnd: string
}

function bucketUnit(startDate: string, endDate: string): 'day' | 'week' | 'month' {
  const start = new Date(startDate + 'T00:00:00')
  const end = new Date(endDate + 'T00:00:00')
  const days = (end.getTime() - start.getTime()) / 86_400_000
  if (days > 91) return 'month'
  if (days > 31) return 'week'
  return 'day'
}

function formatLabel(dateStr: string, unit: 'day' | 'week' | 'month'): string {
  const d = new Date(dateStr + 'T00:00:00')
  if (unit === 'month') {
    const mon = d.toLocaleDateString('en-IN', { month: 'short' })
    const yr = d.getFullYear().toString().slice(2)
    return `${mon} '${yr}`
  }
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

// Truncate (not round) to 1 decimal so a displayed value never overstates
// the real amount — e.g. ₹81,483 must read "₹81.4K", not "₹81.5K" or "₹81K".
function truncate1(value: number, divisor: number): string {
  return (Math.floor((value / divisor) * 10) / 10).toFixed(1)
}

export function formatINR(value: number) {
  const abs = Math.abs(value)
  const sign = value < 0 ? '-' : ''
  if (abs >= 100_000) return `${sign}₹${truncate1(abs, 100_000)}L`
  if (abs >= 1_000) return `${sign}₹${truncate1(abs, 1_000)}K`
  return `${sign}₹${abs.toFixed(0)}`
}

export function getCashFlowChartModel({ byAccount = [], periodStart, periodEnd }: CashFlowChartProps) {
  const unit = bucketUnit(periodStart, periodEnd)

  // Unique sorted dates and account names
  const dates = [...new Set(byAccount.map(b => b.date))].sort()
  const accountNames = [...new Set(byAccount.map(b => b.account_name))].sort()

  // Build lookup: date → accountName → { balance, net }
  const lookup = new Map<string, Map<string, { balance: number; net: number }>>()
  for (const b of byAccount) {
    if (!lookup.has(b.date)) lookup.set(b.date, new Map())
    lookup.get(b.date)!.set(b.account_name, {
      balance: parseFloat(b.balance),
      net: parseFloat(b.net),
    })
  }

  const rows = dates.map(date => {
    const row: Record<string, string | number | null> = { label: formatLabel(date, unit) }
    for (const name of accountNames) {
      const entry = lookup.get(date)?.get(name)
      row[name] = entry?.balance ?? null
      row[`${name}__net`] = entry?.net ?? null
    }
    return row
  })

  const unitLabel = unit === 'month' ? 'monthly' : unit === 'week' ? 'weekly' : 'daily'

  return { rows, accountNames, unitLabel }
}

export type CashFlowChartModel = ReturnType<typeof getCashFlowChartModel>
