import type { ComponentPropsWithRef } from 'react'
import { useDesign } from '../../designs/context'
import type { ButtonVariant } from '../../designs/styles'

export type { ButtonVariant } from '../../designs/styles'

export interface ButtonProps extends ComponentPropsWithRef<'button'> {
  variant?: ButtonVariant
}

export function Button({ variant = 'primary', className, ...props }: ButtonProps) {
  const { styles } = useDesign()
  const classes = [styles.button[variant], className].filter(Boolean).join(' ')
  return <button {...props} className={classes || undefined} />
}
