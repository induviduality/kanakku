import type { ComponentPropsWithRef } from 'react'

const variantClass = {
  primary: 'kk-btn-primary',
  ghost: 'kk-btn-ghost',
  destructive: 'kk-btn-danger',
  'solid-primary': 'rounded-md px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700',
  'solid-destructive': 'rounded-md px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700',
  outline: 'rounded-md px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 hover:bg-gray-50',
  unstyled: '',
} as const

export type ButtonVariant = keyof typeof variantClass

interface ButtonProps extends ComponentPropsWithRef<'button'> {
  variant?: ButtonVariant
}

export function Button({ variant = 'primary', className, ...props }: ButtonProps) {
  const classes = [variantClass[variant], className].filter(Boolean).join(' ')
  return <button {...props} className={classes || undefined} />
}
