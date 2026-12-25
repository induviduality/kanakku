import type { ComponentPropsWithRef } from 'react'
import { Button } from './Button'

interface IconButtonProps extends ComponentPropsWithRef<'button'> {
  tone?: 'default' | 'destructive'
  size?: 'compact' | 'default'
}

export function IconButton({ tone = 'default', size = 'default', className, ...props }: IconButtonProps) {
  const classes = [
    size === 'compact' ? 'p-1' : 'p-1.5',
    'rounded text-fg-muted',
    tone === 'destructive' ? 'hover:text-negative-dim hover:bg-negative/10' : 'hover:text-fg hover:bg-surface-2',
    'transition-colors',
    className,
  ].filter(Boolean).join(' ')
  return <Button {...props} variant="unstyled" className={classes} />
}
