import type { ReactNode } from 'react'

export type GuestLayoutProps = { children: ReactNode; card?: boolean }

export function GuestLayout({ children, card = true }: GuestLayoutProps) {
  return (
    <main className="guest-layout">
      {card ? <div className="guest-card">{children}</div> : children}
    </main>
  )
}
