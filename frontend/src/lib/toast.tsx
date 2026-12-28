import { useDesign } from '../designs/context'
import * as Toast from '@radix-ui/react-toast'
import { createContext, useCallback, useContext, useRef, useState } from 'react'

type ToastVariant = 'default' | 'error'

interface ToastItem {
  id: number
  message: string
  variant: ToastVariant
}

interface ToastContextValue {
  toast: (message: string, variant?: ToastVariant) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const { styles: { toast: presentation } } = useDesign()
  const [items, setItems] = useState<ToastItem[]>([])
  const counter = useRef(0)

  const toast = useCallback((message: string, variant: ToastVariant = 'default') => {
    const id = ++counter.current
    setItems(prev => [...prev, { id, message, variant }])
  }, [])

  function dismiss(id: number) {
    setItems(prev => prev.filter(t => t.id !== id))
  }

  return (
    <ToastContext.Provider value={{ toast }}>
      <Toast.Provider swipeDirection="right">
        {children}
        {items.map(item => (
          <Toast.Root
            key={item.id}
            open
            onOpenChange={open => { if (!open) dismiss(item.id) }}
            duration={4000}
            className={presentation.root + ' ' + presentation.tone[item.variant]}
          >
            <Toast.Description className={presentation.description}>{item.message}</Toast.Description>
            <Toast.Close
              aria-label="close"
              className={presentation.close}
            >
              ✕
            </Toast.Close>
          </Toast.Root>
        ))}
        <Toast.Viewport className={presentation.viewport} />
      </Toast.Provider>
    </ToastContext.Provider>
  )
}
