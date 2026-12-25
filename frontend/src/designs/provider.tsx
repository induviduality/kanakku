import type { ReactNode } from 'react'
import { classicDesign } from './classic'
import { DesignContext } from './context'

export function DesignProvider({ children }: { children: ReactNode }) {
  return <DesignContext.Provider value={classicDesign}>{children}</DesignContext.Provider>
}
