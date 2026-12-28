import type { ReactNode } from 'react'

interface ReviewDialogProps {
  title: ReactNode
  description: ReactNode
  onClose: () => void
  dismissible?: boolean
  bodyClassName: string
  footerClassName: string
  footer: ReactNode
  children: ReactNode
  dialogs?: ReactNode
}

/** The Classic comparison dialog retains its existing backdrop dismissal behavior. */
export function ReviewDialog({ title, description, onClose, dismissible = true, bodyClassName, footerClassName, footer, children, dialogs }: ReviewDialogProps) {
  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={e => { if (e.target === e.currentTarget && dismissible) onClose() }}>
      <div className="bg-surface rounded-xl shadow-xl w-full max-w-lg border border-border/50">
        <div className="px-5 py-4 border-b border-border/50">
          <h2 className="font-semibold text-fg text-base">{title}</h2>
          <p className="text-xs text-fg-faint mt-0.5">{description}</p>
        </div>
        <div className={bodyClassName}>{children}</div>
        <div className={footerClassName}>{footer}</div>
      </div>
      {dialogs}
    </div>
  )
}
