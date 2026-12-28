import type { GuestLayoutProps } from '../../../ui/templates/GuestLayout'

export function ClassicGuestLayout({ children, card = true }: GuestLayoutProps) {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50">
      {card ? <div className="w-full max-w-sm space-y-6 p-8 bg-white rounded-xl shadow">{children}</div> : children}
    </main>
  )
}
