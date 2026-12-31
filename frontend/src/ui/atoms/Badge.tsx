import type { ComponentPropsWithRef } from 'react'

export type BadgeTone = 'accent' | 'positive' | 'negative' | 'warning' | 'neutral'

interface BadgeProps extends ComponentPropsWithRef<'span'> {
  tone?: BadgeTone
  size?: 'default' | 'small'
}

export function Badge({ tone = 'neutral', size = 'default', className, ...props }: BadgeProps) {
  return <span {...props} className={['badge', className].filter(Boolean).join(' ')} data-tone={tone} data-size={size} />
}
