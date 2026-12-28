import type { ComponentPropsWithRef } from 'react'
import { useDesign } from '../../designs/context'

interface SelectProps extends ComponentPropsWithRef<'select'> {
  variant?: 'default' | 'unstyled'
}

export function Select({ variant = 'default', className, ...props }: SelectProps) {
  const { styles } = useDesign()
  const classes = [variant === 'default' ? styles.input : '', className].filter(Boolean).join(' ')
  return <select {...props} className={classes || undefined} />
}
