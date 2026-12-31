import { useLayoutEffect, type ReactNode } from 'react'
import { classicDesign } from './classic'
import { DesignContext } from './context'
import type { Design } from './types'

export function DesignProvider({ children, design = classicDesign }: { children: ReactNode; design?: Design }) {
  useLayoutEffect(() => {
    const root = document.documentElement
    const previous = root.getAttribute('data-design')
    root.setAttribute('data-design', design.id)
    return () => {
      if (previous === null) root.removeAttribute('data-design')
      else root.setAttribute('data-design', previous)
    }
  }, [design.id])

  return <DesignContext.Provider value={design}>{children}</DesignContext.Provider>
}
