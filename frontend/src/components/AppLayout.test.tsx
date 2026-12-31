import { afterEach, describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import AppLayout from './AppLayout'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { DesignProvider } from '../designs/provider'
import { clearAccessToken, setAccessToken } from '../lib/auth-storage'

let mockPathname = '/'

vi.mock('@tanstack/react-router', () => ({
  useRouterState: () => ({
    location: { pathname: mockPathname },
  }),
  Outlet: () => <div data-testid="outlet" />,
  Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a>,
  useNavigate: () => vi.fn(),
  useSearch: () => ({}),
  useMatch: () => ({ pathname: '/' }),
  useMatches: () => [{ pathname: '/' }],
  useRouter: () => ({ subscribe: vi.fn() }),
}))

vi.mock('./nav/TopNav', () => ({ default: () => <div data-testid="top-nav" /> }))
vi.mock('./nav/SideNav', () => ({ default: () => <div data-testid="side-nav" /> }))
vi.mock('./nav/MobileNav', () => ({ default: () => <div data-testid="mobile-nav" /> }))
vi.mock('../lib/period-context', () => ({
  PeriodProvider: ({ children }: { children: ReactNode }) => <div data-testid="period-provider">{children}</div>,
  usePeriod: () => ({ dashboardParams: {}, setPeriod: vi.fn() }),
}))

function renderLayout() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={qc}>
      <DesignProvider><AppLayout /></DesignProvider>
    </QueryClientProvider>
  )
}

describe('AppLayout', () => {
  afterEach(() => clearAccessToken())

  it('renders guest layout for /login', () => {
    mockPathname = '/login'
    renderLayout()
    expect(screen.queryByTestId('top-nav')).not.toBeInTheDocument()
    expect(screen.queryByTestId('side-nav')).not.toBeInTheDocument()
    expect(screen.queryByTestId('mobile-nav')).not.toBeInTheDocument()
    expect(screen.getByTestId('outlet')).toBeInTheDocument()
    expect(screen.getByTestId('period-provider')).toBeInTheDocument()
  })

  it('renders normal layout for /', () => {
    mockPathname = '/'
    setAccessToken('test-access-token')
    renderLayout()
    expect(screen.getByTestId('top-nav')).toBeInTheDocument()
    expect(screen.getByTestId('side-nav')).toBeInTheDocument()
    expect(screen.getByTestId('mobile-nav')).toBeInTheDocument()
    expect(screen.getByTestId('outlet')).toBeInTheDocument()
    expect(screen.getByTestId('period-provider')).toBeInTheDocument()
  })

  it('renders guest layout for sub-routes like /setup/profile', () => {
    mockPathname = '/setup/profile'
    renderLayout()
    expect(screen.queryByTestId('top-nav')).not.toBeInTheDocument()
  })
})
