export const PREDEFINED_RRULES: { value: string; label: string }[] = [
  { value: 'FREQ=DAILY',              label: 'Daily' },
  { value: 'FREQ=WEEKLY',             label: 'Weekly' },
  { value: 'FREQ=MONTHLY;BYMONTHDAY=1', label: 'Monthly' },
  { value: 'FREQ=MONTHLY;INTERVAL=3', label: 'Quarterly' },
  { value: 'FREQ=YEARLY',             label: 'Yearly' },
]

export const RRULE_OPTIONS: { value: string; label: string }[] = [
  { value: 'FREQ=DAILY',              label: 'Daily' },
  { value: 'FREQ=WEEKLY',             label: 'Weekly' },
  { value: 'FREQ=MONTHLY',            label: 'Monthly' },
  { value: 'FREQ=MONTHLY;INTERVAL=3', label: 'Quarterly' },
  { value: 'FREQ=YEARLY',             label: 'Yearly' },
]

export function customIntervalRrule(days: number) {
  return days === 1 ? 'FREQ=DAILY' : `FREQ=DAILY;INTERVAL=${days}`
}
