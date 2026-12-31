import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import type { RenderResult } from '@testing-library/react'
import type { ReactNode } from 'react'
import { ToastProvider } from '../lib/toast'
import { PeriodProvider } from '../lib/period-context'

export function renderWithQuery(ui: ReactNode): RenderResult {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <PeriodProvider>{ui}</PeriodProvider>
      </ToastProvider>
    </QueryClientProvider>,
  )
}
