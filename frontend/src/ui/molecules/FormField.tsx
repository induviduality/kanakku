import type { ReactNode } from 'react'
import type { FieldLabelVariant } from '../../designs/styles'
import { useDesign } from '../../designs/context'

interface FormFieldProps {
  label: ReactNode
  htmlFor?: string
  labelVariant?: FieldLabelVariant
  children: ReactNode
}

export function FormField({ label, htmlFor, labelVariant = 'standard', children }: FormFieldProps) {
  const { styles } = useDesign()
  return (
    <div>
      <label htmlFor={htmlFor} className={styles.fieldLabel[labelVariant]}>{label}</label>
      {children}
    </div>
  )
}
