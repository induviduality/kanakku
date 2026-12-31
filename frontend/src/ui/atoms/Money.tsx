import type { ComponentPropsWithRef } from 'react'
import { formatMoneyAmount } from '../../lib/money'

interface MoneyProps extends Omit<ComponentPropsWithRef<'span'>, 'children'> {
  value: number
  prefix?: string
  format?: Intl.NumberFormatOptions
}

export function Money({ value, prefix = '', format, className, ...props }: MoneyProps) {
  return <span {...props} className={["money", className].filter(Boolean).join(" ")} >{prefix}{formatMoneyAmount(value, format)}</span>
}
