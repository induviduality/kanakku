import type { ReactNode } from 'react'

export function KeyValueRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5 border-b border-border last:border-0">
      <span className="text-xs text-fg-muted shrink-0">{label}</span>
      <span className="text-xs text-fg text-right">{value}</span>
    </div>
  )
}
