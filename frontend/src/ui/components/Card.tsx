import type { ComponentPropsWithRef } from 'react'

interface CardProps extends ComponentPropsWithRef<'div'> {
  variant?: 'panel' | 'interactive'
  align?: 'start' | 'center'
}

export function Card({ variant = 'panel', align = 'start', className, ...props }: CardProps) {
  return <div {...props} className={['card', className].filter(Boolean).join(' ')} data-variant={variant} data-align={align} />
}
