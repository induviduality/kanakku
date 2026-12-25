import type { ReactNode } from 'react'

export function DetailSection({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <p className="kk-section-label">{label}</p>
      {children}
    </div>
  )
}
