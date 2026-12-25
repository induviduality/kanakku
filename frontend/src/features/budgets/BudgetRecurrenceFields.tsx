import { Button } from '../../ui/atoms/Button'
import { Input } from '../../ui/atoms/Input'
import { Select } from '../../ui/atoms/Select'
import { SegmentedControl } from '../../ui/molecules/SegmentedControl'
import { PREDEFINED_RRULES, RRULE_OPTIONS } from './budgetRecurrence'

const LABEL_CLS = 'block text-sm font-medium text-gray-700'
const INPUT_CLS = 'mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500'

interface ScheduleProps {
  scheduleKind: 'predefined' | 'custom'
  setScheduleKind: (value: 'predefined' | 'custom') => void
  predefined: string
  setPredefined: (value: string) => void
  customDays: string
  setCustomDays: (value: string) => void
}

export function BudgetScheduleFields({ scheduleKind, setScheduleKind, predefined, setPredefined, customDays, setCustomDays }: ScheduleProps) {
  return (
    <div className="space-y-4 rounded-xl border border-gray-200 p-4 bg-gray-50">
      <div>
        <label className={LABEL_CLS}>Schedule</label>
        <SegmentedControl
          options={[{ value: 'predefined', label: 'Predefined' }, { value: 'custom', label: 'Custom interval' }]}
          value={scheduleKind}
          onChange={setScheduleKind}
        />
      </div>
    
      {scheduleKind === 'predefined' ? (
        <div>
          <label className={LABEL_CLS}>Repeats</label>
          <div className="mt-2 flex flex-wrap gap-2">
            {PREDEFINED_RRULES.map(o => (
              <Button variant="unstyled"
                key={o.value}
                type="button"
                onClick={() => setPredefined(o.value)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                  predefined === o.value
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white text-gray-600 border-gray-300 hover:border-indigo-400'
                }`}
              >
                {o.label}
              </Button>
            ))}
          </div>
        </div>
      ) : (
        <div>
          <label htmlFor="budget-custom-days" className={LABEL_CLS}>Refresh every</label>
          <div className="mt-1 flex items-center gap-2">
            <Input variant="unstyled"
              id="budget-custom-days"
              type="number"
              min="1"
              step="1"
              value={customDays}
              onChange={e => setCustomDays(e.target.value)}
              className="w-24 rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="14"
            />
            <span className="text-sm text-gray-500">days</span>
          </div>
          {parseInt(customDays, 10) > 0 && (
            <p className="mt-1.5 text-xs text-indigo-600 font-medium">
              Resets every {customDays} day{parseInt(customDays, 10) !== 1 ? 's' : ''}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

export function BudgetRecurrenceSelect({ rrule, setRrule }: { rrule: string; setRrule: (value: string) => void }) {
  return (
    <div>
      <label htmlFor="budget-rrule" className={LABEL_CLS}>Recurrence</label>
      <Select variant="unstyled"
        id="budget-rrule"
        value={rrule}
        onChange={(e) => setRrule(e.target.value)}
        className={INPUT_CLS}
      >
        {RRULE_OPTIONS.map(o => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </Select>
    </div>
  )
}
