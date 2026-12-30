import { Card } from '../../ui/components/Card'
import NumberFlow from '@number-flow/react'
import { Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { INR_FORMAT } from '../../features/dashboard/dashboardFormats'
import { Button } from '../../ui/atoms/Button'

export type StatCardProps = {
  label: string
  amount: number
  format?: Parameters<typeof NumberFlow>[0]['format']
  sub?: string
  trend?: { delta: number | null; label: string }
}

export type BalanceCardProps = {
  netWorth: number
  cash: number
  owed: number
  totalEarmarked?: number
  availableCash?: number
  isOvercommitted?: boolean
  hidden: boolean
  onToggleHidden: () => void
}

export function StatCard({
  label,
  amount,
  format,
  sub,
  trend,
}: StatCardProps) {
  const [displayed, setDisplayed] = useState(0)
  useEffect(() => { setDisplayed(amount) }, [amount])

  return (
    <Card variant="interactive">
      <p className="field-caption">{label}</p>
      <NumberFlow
        value={displayed}
        format={format}
        className="numeric-text stat-card-title"
      />
      <div className="stat-card-row">
        {sub && <p className="faint-caption">{sub}</p>}
        {trend?.delta != null && (
          <span className={`stat-card-caption ${trend.delta >= 0 ? "positive-text" : "stat-card-text-inactive"}`}>
            {trend.delta >= 0 ? '▲' : '▼'} {Math.abs(trend.delta).toFixed(1)}pp vs {trend.label}
          </span>
        )}
      </div>
    </Card>
  )
}

export function BalanceCard({
  netWorth,
  cash,
  owed,
  totalEarmarked = 0,
  availableCash = 0,
  isOvercommitted = false,
  hidden,
  onToggleHidden,
}: BalanceCardProps) {
  const [displayed, setDisplayed] = useState(0)
  useEffect(() => { setDisplayed(netWorth) }, [netWorth])

  const money = (n: number) => `₹${Math.abs(n).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`

  return (
    <Card variant="interactive">
      <div className="content-heading-row">
        <p className="field-caption">Net Worth</p>
        <Button variant="unstyled"
          onClick={onToggleHidden}
          className="balance-card-action"
          aria-label={hidden ? 'Show balance' : 'Hide balance'}
        >
          {hidden ? (
            <svg className="icon-standard" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.477 10.49A3 3 0 0013.5 13.5M6.228 6.228A10.451 10.451 0 003 12c1.657 3.878 5.523 6.5 9 6.5a10.42 10.42 0 004.592-1.054M9.75 4.562A10.44 10.44 0 0112 4.5c3.477 0 7.343 2.622 9 6.5a10.45 10.45 0 01-1.777 2.82" />
            </svg>
          ) : (
            <svg className="icon-standard" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.964-7.178z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          )}
        </Button>
      </div>
      {hidden ? (
        <p className="numeric-text balance-card-title">••••••</p>
      ) : (
        <NumberFlow
          value={displayed}
          format={INR_FORMAT}
          className="numeric-text balance-card-title-strong-large"
        />
      )}
      {hidden ? (
        <p className="balance-card-caption">cash & debt hidden</p>
      ) : (
        <div className="balance-card-stack">
          <div className="inline-content-regular">
            <span className="faint-text">Cash <span className="numeric-text balance-card-text">{money(cash)}</span></span>
            {owed !== 0 && (
              <span className="faint-text">Owed <span className="numeric-text balance-card-text-danger">{money(owed)}</span></span>
            )}
          </div>
          {totalEarmarked > 0 && (
            <div className="balance-card-row">
              {isOvercommitted && <span title="Earmarks exceed cash in hand" className="balance-card-earmarks-exceed-cash-in">⚠️</span>}
              <Link to="/earmarks" className="balance-card-earmark-link">
                <span><span className="numeric-text balance-card-text-layout">{money(totalEarmarked)}</span> earmarked</span>
                <span>·</span>
                <span><span className={`numeric-text ${isOvercommitted ? "balance-card-earmarks-exceed-cash-in" : "positive-text"}`}>{money(availableCash)}</span> available</span>
              </Link>
            </div>
          )}
        </div>
      )}
    </Card>
  )
}
