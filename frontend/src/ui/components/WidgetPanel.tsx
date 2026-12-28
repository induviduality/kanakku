import { Card } from './Card'
import type { ReactNode } from 'react'

export type WidgetPanelProps = { title: ReactNode; action?: ReactNode; children: ReactNode }

export function WidgetPanel({ title, action, children }: WidgetPanelProps) {
  return (
    <Card>
      <div className="widget-heading">
        <h2 className="widget-title">{title}</h2>
        {action}
      </div>
      {children}
    </Card>
  )
}
