import { Button } from '../atoms/Button'

export interface SegmentedControlProps<T extends string> {
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
  variant?: 'classic' | 'tabs'
}

export function SegmentedControl<T extends string>({ options, value, onChange, variant = 'classic' }: SegmentedControlProps<T>) {
  const isTabs = variant === 'tabs'

  return (
    <div className="segmented-control" data-variant={isTabs ? "tabs" : "options"}>
      {options.map(option => (
        <Button
          variant="unstyled"
          key={option.value}
          type={isTabs ? undefined : 'button'}
          onClick={() => onChange(option.value)}
          data-active={value === option.value}
          aria-selected={isTabs ? value === option.value : undefined}
          role={isTabs ? 'tab' : undefined}
          className="segmented-option"
        >
          {option.label}
        </Button>
      ))}
    </div>
  )
}
