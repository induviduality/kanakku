import type { ComponentPropsWithRef } from 'react'

interface InputProps extends ComponentPropsWithRef<'input'> {
  variant?: 'default' | 'unstyled'
}

export function Input({ variant = 'default', className, ...props }: InputProps) {
  const classes = [variant === 'default' ? 'kk-input' : '', className].filter(Boolean).join(' ')
  return <input {...props} className={classes || undefined} />
}
