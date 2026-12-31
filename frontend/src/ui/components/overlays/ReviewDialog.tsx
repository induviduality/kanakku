import type { ReactNode } from 'react'

export interface ReviewDialogProps {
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

export function ReviewDialog({ title, description, onClose, dismissible = true, bodyClassName, footerClassName, footer, children, dialogs }: ReviewDialogProps) {
  return (
    <div role="dialog" aria-modal="true" className="review-overlay" onClick={e => { if (e.target === e.currentTarget && dismissible) onClose() }}>
      <div className="review-dialog">
        <div className="review-header">
          <h2 className="review-title">{title}</h2>
          <p className="review-description">{description}</p>
        </div>
        <div className={bodyClassName}>{children}</div>
        <div className={footerClassName}>{footer}</div>
      </div>
      {dialogs}
    </div>
  )
}
