import type { ComponentPropsWithRef } from 'react'

export type ButtonVariant = 'primary' | 'ghost' | 'destructive' | 'solid-primary' | 'solid-destructive' | 'outline' | 'unstyled'

export interface ButtonProps extends ComponentPropsWithRef<'button'> {
  variant?: ButtonVariant
}

export function Button({ variant = 'primary', className, ...props }: ButtonProps) {
  return <button {...props} className={["button", className].filter(Boolean).join(" ")} data-variant={variant} />
}
