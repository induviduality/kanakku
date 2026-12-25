import type { ReactNode } from 'react'

const labelClass = {
  standard: 'block text-sm font-medium text-gray-700',
  muted: 'block text-sm font-medium text-fg-muted',
  'muted-spaced': 'block text-sm font-medium text-fg-muted mb-1',
  compact: 'block text-xs font-medium text-gray-600 mb-1',
  caption: 'kk-label block mb-1',
} as const

interface FormFieldProps {
  label: ReactNode
  htmlFor?: string
  labelVariant?: keyof typeof labelClass
  children: ReactNode
}

export function FormField({ label, htmlFor, labelVariant = 'standard', children }: FormFieldProps) {
  return (
    <div>
      <label htmlFor={htmlFor} className={labelClass[labelVariant]}>{label}</label>
      {children}
    </div>
  )
}
