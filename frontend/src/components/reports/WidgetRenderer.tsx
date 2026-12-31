import { getWidgetRendererModel } from '../../features/reports/widgetRendererModel'
import type { WidgetRendererProps, WidgetRendererModel } from '../../features/reports/widgetRendererModel'
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

export default function WidgetRenderer(props: WidgetRendererProps) {

  return <WidgetRendererContent {...getWidgetRendererModel(props)} />
}

const CHART_COLORS = [
  'var(--kk-accent)',
  'var(--kk-chart-amber)',
  'var(--kk-chart-emerald)',
  'var(--kk-negative)',
  'var(--kk-chart-blue)',
  'var(--kk-chart-violet)',
  'var(--kk-chart-pink)',
]

const tooltipStyle = {
  backgroundColor: 'var(--kk-bg-3)',
  border: '1px solid var(--kk-border-strong)',
  borderRadius: 'var(--kk-radius-md)',
  color: 'var(--kk-fg)',
  fontSize: 12,
}

const axisStyle = { fill: 'var(--kk-fg-faint)', fontSize: 11 }

function KPIWidget({ label, value }: { label: string; value: unknown }) {
  return (
    <div className="kpiwidget-row">
      <p className="numeric-text kpiwidget-title">{String(value)}</p>
      <p className="kpiwidget-text">{label}</p>
    </div>
  )
}

function TableWidget({ data, columns }: { data: Record<string, unknown>[]; columns: string[] }) {
  return (
    <div className="table-widget-caption">
      <table className="table-widget-table">
        <thead>
          <tr className="table-widget-row">
            {columns.map((col) => (
              <th key={col} className="table-widget-column-heading">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i} className="table-widget-row-surface-interactive">
              {columns.map((col) => (
                <td key={col} className="table-widget-cell">
                  {String(row[col] ?? '')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function WidgetRendererContent({ vizType, data, columns, xKey, yKey, nameKey, valueKey, kpiLabel, kpiValue }: WidgetRendererModel) {
  if (vizType === 'kpi') {
    return <KPIWidget label={kpiLabel} value={kpiValue} />
  }
  if (vizType === 'table') {
    return <TableWidget data={data} columns={columns} />
  }
  if (vizType === 'bar') {
    return (
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 4, right: 8, bottom: 4, left: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--kk-border)" />
          <XAxis dataKey={xKey} tick={axisStyle} axisLine={false} tickLine={false} />
          <YAxis tick={axisStyle} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'var(--kk-accent-subtle)' }} />
          <Bar dataKey={yKey} fill="var(--kk-accent)" radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    )
  }
  if (vizType === 'line') {
    return (
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 4, right: 8, bottom: 4, left: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--kk-border)" />
          <XAxis dataKey={xKey} tick={axisStyle} axisLine={false} tickLine={false} />
          <YAxis tick={axisStyle} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={tooltipStyle} />
          <Line type="monotone" dataKey={yKey} stroke="var(--kk-accent)" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    )
  }
  if (vizType === 'pie') {
    return (
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey={valueKey}
            nameKey={nameKey}
            cx="50%"
            cy="50%"
            outerRadius="70%"
            label={({ name }) => name}
            labelLine={false}
          >
            {data.map((_, i) => (
              <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip contentStyle={tooltipStyle} />
        </PieChart>
      </ResponsiveContainer>
    )
  }
  return null
}
