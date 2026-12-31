import { Card } from '../../ui/components/Card'
import { getCashFlowChartModel, formatINR } from '../../features/dashboard/cashFlowChartModel'
import type { CashFlowChartProps, CashFlowChartModel } from '../../features/dashboard/cashFlowChartModel'
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

export default function CashFlowChart(props: CashFlowChartProps) {

  return <CashFlowChartContent {...getCashFlowChartModel(props)} />
}

const ACCOUNT_COLORS = [
  'var(--kk-chart-blue)', // blue
  'var(--kk-chart-green)', // green
  'var(--kk-chart-orange)', // orange
  'var(--kk-chart-purple)', // purple
  'var(--kk-chart-pink)', // pink
  'var(--kk-chart-teal)', // teal
]

interface TooltipEntry { name: string; value: number; color: string; payload: Record<string, number | null> }

export function CustomTooltip({ active, payload, label }: {
  active?: boolean
  payload?: TooltipEntry[]
  label?: string
}) {
  if (!active || !payload?.length) return null
  // Filter out __net hidden keys; recharts passes all dataKeys
  const lines = payload.filter(p => !p.name.endsWith('__net'))
  return (
    <Card className="custom-tooltip-stack" variant="interactive">
      <p className="custom-tooltip-text">{label}</p>
      {lines.map((p) => {
        const net = p.payload[`${p.name}__net`] as number | null
        return (
          <div key={p.name} className="custom-tooltip-stack-layout">
            <div className="inline-content">
              <span className="custom-tooltip-content" style={{ background: p.color }} />
              <span className="custom-tooltip-text-truncated">{p.name}</span>
              <span className="numeric-text custom-tooltip-text-strong">{formatINR(p.value)}</span>
            </div>
            {net != null && net !== 0 && (
              <p className={`numeric-text custom-tooltip-text-right ${net > 0 ? "positive-text" : "custom-tooltip-text-inactive"}`}>
                {net > 0 ? '+' : ''}{formatINR(net)}
              </p>
            )}
          </div>
        )
      })}
    </Card>
  )
}

function CashFlowChartContent({ rows, accountNames, unitLabel }: CashFlowChartModel) {
  if (rows.length === 0) {
    return (
      <p className="cash-flow-chart-text">No transactions in this period.</p>
    )
  }

  return (
    <div>
      <p className="cash-flow-chart-caption">
        {unitLabel} buckets &middot; {accountNames.length} account{accountNames.length !== 1 ? 's' : ''} &middot; closing balance per bucket
      </p>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={rows} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--kk-border)" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: 'var(--kk-fg-faint)' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tickFormatter={formatINR}
            tick={{ fontSize: 11, fill: 'var(--kk-fg-faint)' }}
            axisLine={false}
            tickLine={false}
            width={56}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: 11, color: 'var(--kk-fg-muted)', paddingTop: 8 }}
          />
          {accountNames.map((name, i) => (
            <Line
              key={name}
              type="monotone"
              dataKey={name}
              stroke={ACCOUNT_COLORS[i % ACCOUNT_COLORS.length]}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
              connectNulls={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
