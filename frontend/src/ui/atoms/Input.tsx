import type { ComponentPropsWithRef } from 'react'
import { useDesign } from '../../designs/context'

interface InputProps extends ComponentPropsWithRef<'input'> {
  variant?: 'default' | 'unstyled'
}

export function Input({ variant = 'default', className, ...props }: InputProps) {
  const { styles } = useDesign()
  const classes = [variant === 'default' ? styles.input : '', className].filter(Boolean).join(' ')
  return <input {...props} className={classes || undefined} />
}
