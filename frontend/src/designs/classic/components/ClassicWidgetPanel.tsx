import type { WidgetPanelProps } from '../../../ui/components/WidgetPanel'

export function ClassicWidgetPanel({ title, action, children }: WidgetPanelProps) {
  return (
    <div className="kk-panel">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-fg tracking-tight">{title}</h2>
        {action}
      </div>
      {children}
    </div>
  )
}
