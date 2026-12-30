import { formatMoneyAmount } from '../../lib/money'

interface Props {
  description: string | null
  date: string
  amount: string | number
  type: string
  imported?: boolean
}

export type ImportTransactionComparisonProps = Props

export function ImportTransactionComparison({ description, date, amount, type, imported = false }: ImportTransactionComparisonProps) {
  return (
    <div className={`import-transaction-comparison-panel ${imported ? "import-transaction-comparison-content-active" : "import-transaction-comparison-content-inactive"} import-transaction-comparison-stack`}>
      <p className="content-title">{description || '—'}</p>
      <p className="numeric-text import-transaction-comparison-text">
        {date} · ₹{formatMoneyAmount(Number(amount))}
        <span className={`import-transaction-comparison-content ${type === 'income' ? "positive-text" : "import-transaction-comparison-text-inactive"}`}>{type}</span>
      </p>
    </div>
  )
}
