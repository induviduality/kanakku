import type { ReactNode } from 'react'

export type BadgeTone = 'accent' | 'positive' | 'negative' | 'warning' | 'neutral'

export function Badge({ tone = 'neutral', size = 'default', children }: { tone?: BadgeTone; size?: 'default' | 'small'; children: ReactNode }) {
  return <span className="badge" data-tone={tone} data-size={size}>{children}</span>
}
