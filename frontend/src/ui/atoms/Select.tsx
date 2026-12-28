import type { ComponentPropsWithRef } from 'react'

interface SelectProps extends ComponentPropsWithRef<'select'> {
  variant?: 'default' | 'unstyled'
}

export function Select({ variant = 'default', className, ...props }: SelectProps) {
  return <select {...props} className={["select", className].filter(Boolean).join(" ")} data-variant={variant} />
}
