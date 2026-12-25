import type { ComponentPropsWithRef } from 'react'

interface SelectProps extends ComponentPropsWithRef<'select'> {
  variant?: 'default' | 'unstyled'
}

export function Select({ variant = 'default', className, ...props }: SelectProps) {
  const classes = [variant === 'default' ? 'kk-input' : '', className].filter(Boolean).join(' ')
  return <select {...props} className={classes || undefined} />
}
