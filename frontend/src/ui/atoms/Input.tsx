import type { ComponentPropsWithRef } from 'react'

interface InputProps extends ComponentPropsWithRef<'input'> {
  variant?: 'default' | 'unstyled'
}

export function Input({ variant = 'default', className, ...props }: InputProps) {
  return <input {...props} className={["input", className].filter(Boolean).join(" ")} data-variant={variant} />
}
