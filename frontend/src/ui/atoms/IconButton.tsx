import type { ComponentPropsWithRef } from 'react'

interface IconButtonProps extends ComponentPropsWithRef<'button'> {
  tone?: 'default' | 'destructive' | 'accent'
  size?: 'compact' | 'default' | 'row'
}

export function IconButton({ tone = 'default', size = 'default', className, ...props }: IconButtonProps) {
  return <button {...props} className={["icon-button", className].filter(Boolean).join(" ")} data-tone={tone} data-size={size} />
}
