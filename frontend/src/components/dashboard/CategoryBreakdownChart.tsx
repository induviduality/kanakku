import type { CategoryBreakdownItem } from '../../api/dashboard'
import { getCategoryBreakdownChartModel } from '../../features/dashboard/categoryBreakdownChartModel'
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import type { CategoryBreakdownChartModel } from '../../features/dashboard/categoryBreakdownChartModel'

export default function CategoryBreakdownChart({ items }: { items: CategoryBreakdownItem[] }) {

  return <CategoryBreakdownChartContent {...getCategoryBreakdownChartModel(items)} />
}

// Palette chosen for legibility on dark backgrounds — saturated mid-range hues.
const CHART_COLORS = [
  'var(--kk-accent)',       // purple
  'var(--kk-chart-orange)',                // orange
  'var(--kk-positive)',     // green
  'var(--kk-chart-blue)',                // blue
  'var(--kk-chart-pink)',                // pink
  'var(--kk-chart-cyan)',                // cyan
  'var(--kk-warning)',      // amber
  'var(--kk-negative)',     // red
  'var(--kk-chart-lime)',                // lime
  'var(--kk-chart-violet)',                // violet
]

const tooltipStyle = {
  backgroundColor: 'var(--kk-bg-3)',
  border: '1px solid var(--kk-border-strong)',
  borderRadius: 'var(--kk-radius-md)',
  color: 'var(--kk-fg)',
  fontSize: 12,
}

function CategoryBreakdownChartContent({ data }: CategoryBreakdownChartModel) {
  if (data.length === 0) {
    return (
      <p className="category-breakdown-chart-text">No expenses this month</p>
    )
  }

  return (
    <div aria-label="category breakdown chart">
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="45%"
            innerRadius={55}
            outerRadius={85}
            dataKey="value"
            paddingAngle={2}
          >
            {data.map((_, idx) => (
              <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={tooltipStyle}
            formatter={((value: number) => `₹${value.toLocaleString('en-IN')}`) as unknown as never}
            labelStyle={{ color: 'var(--kk-fg-muted)', fontSize: 11 }}
          />
          <Legend
            formatter={(value) => (
              <span style={{ color: 'var(--kk-fg-muted)', fontSize: 12 }}>{value}</span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
