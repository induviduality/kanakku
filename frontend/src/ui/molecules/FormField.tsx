import type { ReactNode } from 'react'

export type FieldLabelVariant = 'standard' | 'muted' | 'muted-spaced' | 'compact' | 'caption'

interface FormFieldProps {
  label: ReactNode
  htmlFor?: string
  labelVariant?: FieldLabelVariant
  children: ReactNode
}

export function FormField({ label, htmlFor, labelVariant = 'standard', children }: FormFieldProps) {
  return (
    <div className="form-field">
      <label htmlFor={htmlFor} className="form-field-label" data-variant={labelVariant}>{label}</label>
      {children}
    </div>
  )
}
