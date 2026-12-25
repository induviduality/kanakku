import { Button } from '../atoms/Button'

interface SegmentedControlProps<T extends string> {
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
  variant?: 'classic' | 'tabs'
}

export function SegmentedControl<T extends string>({ options, value, onChange, variant = 'classic' }: SegmentedControlProps<T>) {
  const isTabs = variant === 'tabs'

  return (
    <div className={isTabs ? 'kk-seg mb-4 self-start inline-flex' : 'mt-1 inline-flex rounded-lg border border-gray-200 bg-gray-100 p-0.5 gap-0.5'}>
      {options.map(option => (
        <Button
          variant="unstyled"
          key={option.value}
          type={isTabs ? undefined : 'button'}
          onClick={() => onChange(option.value)}
          data-active={isTabs ? value === option.value : undefined}
          aria-selected={isTabs ? value === option.value : undefined}
          role={isTabs ? 'tab' : undefined}
          className={isTabs ? 'kk-seg-btn' : `px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
            value === option.value ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          {option.label}
        </Button>
      ))}
    </div>
  )
}
