import type { ComponentPropsWithRef } from 'react'
import { Button } from './Button'
import { useDesign } from '../../designs/context'

interface IconButtonProps extends ComponentPropsWithRef<'button'> {
  tone?: 'default' | 'destructive'
  size?: 'compact' | 'default'
}

export function IconButton({ tone = 'default', size = 'default', className, ...props }: IconButtonProps) {
  const { styles: { iconButton } } = useDesign()
  const classes = [
    iconButton.size[size],
    iconButton.base,
    iconButton.tone[tone],
    iconButton.motion,
    className,
  ].filter(Boolean).join(' ')
  return <Button {...props} variant="unstyled" className={classes} />
}
