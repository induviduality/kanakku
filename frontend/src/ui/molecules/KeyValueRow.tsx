import type { ReactNode } from 'react';

export type KeyValueRowProps = { label: string; value: ReactNode }


export function KeyValueRow({ label, value }: KeyValueRowProps) {
  return (
    <div className="key-value-row">
      <span className="key-value-label">{label}</span>
      <span className="key-value-value">{value}</span>
    </div>
  )
}
