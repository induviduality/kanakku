import type { ReactNode } from 'react'

export function Card({ children, align = 'start' }: { children: ReactNode; align?: 'start' | 'center' }) {
  return <div className="card" data-align={align}>{children}</div>
}
