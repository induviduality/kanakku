import type { ComponentPropsWithRef } from 'react'

interface TextareaProps extends ComponentPropsWithRef<'textarea'> {
  variant?: 'default' | 'unstyled'
}

export function Textarea({ variant = 'default', className, ...props }: TextareaProps) {
  const classes = [variant === 'default' ? 'kk-input' : '', className].filter(Boolean).join(' ')
  return <textarea {...props} className={classes || undefined} />
}
