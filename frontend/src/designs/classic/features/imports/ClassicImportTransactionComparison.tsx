import { formatMoneyAmount } from '../../../../lib/money'

import type { ImportTransactionComparisonProps } from '../../../../features/imports/ImportTransactionComparison'

export function ClassicImportTransactionComparison({ description, date, amount, type, imported = false }: ImportTransactionComparisonProps) {
  return (
    <div className={`rounded border ${imported ? 'border-accent/30 bg-accent/5' : 'border-border/50 bg-surface-2'} px-3 py-2 text-xs space-y-0.5`}>
      <p className="font-medium text-fg">{description || '—'}</p>
      <p className="text-fg-muted kk-mono">
        {date} · ₹{formatMoneyAmount(Number(amount))}
        <span className={`ml-2 ${type === 'income' ? 'text-positive-dim' : 'text-negative-dim'}`}>{type}</span>
      </p>
    </div>
  )
}
