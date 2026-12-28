import type { ComponentPropsWithRef } from 'react'
import { useDesign } from '../../designs/context'

interface TextareaProps extends ComponentPropsWithRef<'textarea'> {
  variant?: 'default' | 'unstyled'
}

export function Textarea({ variant = 'default', className, ...props }: TextareaProps) {
  const { styles } = useDesign()
  const classes = [variant === 'default' ? styles.input : '', className].filter(Boolean).join(' ')
  return <textarea {...props} className={classes || undefined} />
}
