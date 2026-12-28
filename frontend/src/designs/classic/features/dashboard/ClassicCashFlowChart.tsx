import {
CartesianGrid,
Legend,
Line,
LineChart,
ResponsiveContainer,
Tooltip,
XAxis,
YAxis,
} from 'recharts';
import { formatINR,type CashFlowChartModel } from '../../../../features/dashboard/cashFlowChartModel';

const ACCOUNT_COLORS = [
  '#3b82f6', // blue
  '#22c55e', // green
  '#f97316', // orange
  '#a855f7', // purple
  '#ec4899', // pink
  '#14b8a6', // teal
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
    <div className="kk-card text-xs py-2 px-3 space-y-1.5 shadow-lg min-w-[160px]">
      <p className="font-semibold text-fg mb-1">{label}</p>
      {lines.map((p) => {
        const net = p.payload[`${p.name}__net`] as number | null
        return (
          <div key={p.name} className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full shrink-0" style={{ background: p.color }} />
              <span className="text-fg-muted truncate max-w-[100px]">{p.name}</span>
              <span className="ml-auto font-semibold kk-mono text-fg">{formatINR(p.value)}</span>
            </div>
            {net != null && net !== 0 && (
              <p className={`text-right kk-mono pl-4 ${net > 0 ? 'text-positive-dim' : 'text-negative-dim'}`}>
                {net > 0 ? '+' : ''}{formatINR(net)}
              </p>
            )}
          </div>
        )
      })}
    </div>
  )
}

export function ClassicCashFlowChart({ rows, accountNames, unitLabel }: CashFlowChartModel) {
  if (rows.length === 0) {
    return (
      <p className="text-sm text-fg-muted text-center py-8">No transactions in this period.</p>
    )
  }

  return (
    <div>
      <p className="text-xs text-fg-faint mb-3">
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
