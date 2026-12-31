import type { ComponentPropsWithRef } from 'react'

interface TextareaProps extends ComponentPropsWithRef<'textarea'> {
  variant?: 'default' | 'unstyled'
}

export function Textarea({ variant = 'default', className, ...props }: TextareaProps) {
  return <textarea {...props} className={["textarea", className].filter(Boolean).join(" ")} data-variant={variant} />
}
