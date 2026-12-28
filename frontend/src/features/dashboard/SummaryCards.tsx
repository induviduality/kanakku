import { INR_FORMAT } from './dashboardFormats'
import NumberFlow from '@number-flow/react'
import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Button } from '../../ui/atoms/Button'

export function StatCard({
  label,
  amount,
  format,
  sub,
  trend,
}: {
  label: string
  amount: number
  format?: Parameters<typeof NumberFlow>[0]['format']
  sub?: string
  trend?: { delta: number | null; label: string }
}) {
  const [displayed, setDisplayed] = useState(0)
  useEffect(() => { setDisplayed(amount) }, [amount])

  return (
    <div className="kk-card">
      <p className="kk-label">{label}</p>
      <NumberFlow
        value={displayed}
        format={format}
        className="text-2xl font-bold text-fg mt-2 kk-mono block"
      />
      <div className="flex items-center gap-2 mt-1 min-h-[1.25rem]">
        {sub && <p className="text-xs text-fg-faint">{sub}</p>}
        {trend?.delta != null && (
          <span className={`text-xs font-medium ${trend.delta >= 0 ? 'text-positive-dim' : 'text-negative-dim'}`}>
            {trend.delta >= 0 ? '▲' : '▼'} {Math.abs(trend.delta).toFixed(1)}pp vs {trend.label}
          </span>
        )}
      </div>
    </div>
  )
}

export function BalanceCard({
  netWorth,
  cash,
  owed,
  totalEarmarked = 0,
  availableCash = 0,
  isOvercommitted = false,
}: {
  netWorth: number
  cash: number
  owed: number
  totalEarmarked?: number
  availableCash?: number
  isOvercommitted?: boolean
}) {
  const [hidden, setHidden] = useState(false)
  const [displayed, setDisplayed] = useState(0)
  useEffect(() => { setDisplayed(netWorth) }, [netWorth])

  const money = (n: number) => `₹${Math.abs(n).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`

  return (
    <div className="kk-card">
      <div className="flex items-center justify-between">
        <p className="kk-label">Net Worth</p>
        <Button variant="unstyled"
          onClick={() => setHidden((h) => !h)}
          className="text-fg-faint hover:text-fg transition-colors"
          aria-label={hidden ? 'Show balance' : 'Hide balance'}
        >
          {hidden ? (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.477 10.49A3 3 0 0013.5 13.5M6.228 6.228A10.451 10.451 0 003 12c1.657 3.878 5.523 6.5 9 6.5a10.42 10.42 0 004.592-1.054M9.75 4.562A10.44 10.44 0 0112 4.5c3.477 0 7.343 2.622 9 6.5a10.45 10.45 0 01-1.777 2.82" />
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.964-7.178z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          )}
        </Button>
      </div>
      {hidden ? (
        <p className="text-2xl font-bold text-fg mt-2 kk-mono tracking-widest select-none">••••••</p>
      ) : (
        <NumberFlow
          value={displayed}
          format={INR_FORMAT}
          className="text-2xl font-bold text-fg mt-2 kk-mono block"
        />
      )}
      {hidden ? (
        <p className="text-xs text-fg-faint mt-1 min-h-[1.25rem]">cash & debt hidden</p>
      ) : (
        <div className="space-y-1 mt-1 min-h-[1.25rem] text-xs">
          <div className="flex items-center gap-3">
            <span className="text-fg-faint">Cash <span className="text-fg-dim kk-mono">{money(cash)}</span></span>
            {owed !== 0 && (
              <span className="text-fg-faint">Owed <span className="text-negative-dim kk-mono">{money(owed)}</span></span>
            )}
          </div>
          {totalEarmarked > 0 && (
            <div className="flex items-center gap-1.5 text-[11px] text-fg-faint pt-1 border-t border-border/40">
              {isOvercommitted && <span title="Earmarks exceed cash in hand" className="text-negative">⚠️</span>}
              <Link to="/earmarks" className="hover:text-accent transition-colors flex items-center gap-1">
                <span><span className="kk-mono text-fg-muted">{money(totalEarmarked)}</span> earmarked</span>
                <span>·</span>
                <span><span className={`kk-mono ${isOvercommitted ? 'text-negative' : 'text-positive-dim'}`}>{money(availableCash)}</span> available</span>
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
