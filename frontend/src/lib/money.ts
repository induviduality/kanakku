/** Display-only formatting; callers retain their currency, sign and precision rules. */
export function formatMoneyAmount(value: number, options?: Intl.NumberFormatOptions): string {
  return value.toLocaleString('en-IN', options)
}
