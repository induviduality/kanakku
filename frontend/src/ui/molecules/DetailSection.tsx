import type { ReactNode } from 'react';

export type DetailSectionProps = { label: string; children: ReactNode }


export function DetailSection({ label, children }: DetailSectionProps) {
  return (
    <div className="detail-section">
      <p className="detail-section-label">{label}</p>
      {children}
    </div>
  )
}
