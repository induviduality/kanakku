import { PREDEFINED_RRULES, RRULE_OPTIONS } from '../../features/budgets/budgetRecurrence'
import { Button } from '../../ui/atoms/Button'
import { Input } from '../../ui/atoms/Input'
import { Select } from '../../ui/atoms/Select'
import { SegmentedControl } from '../../ui/molecules/SegmentedControl'

interface ScheduleProps {
  scheduleKind: 'predefined' | 'custom'
  setScheduleKind: (value: 'predefined' | 'custom') => void
  predefined: string
  setPredefined: (value: string) => void
  customDays: string
  setCustomDays: (value: string) => void
}

export type BudgetScheduleFieldsProps = ScheduleProps

export type BudgetRecurrenceSelectProps = { rrule: string; setRrule: (value: string) => void }

const LABEL_CLS = 'field-label-standard'

const INPUT_CLS = 'field-control-focus'

export function BudgetScheduleFields({ scheduleKind, setScheduleKind, predefined, setPredefined, customDays, setCustomDays }: BudgetScheduleFieldsProps) {
  return (
    <div className="budget-schedule-fields-stack">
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
          <div className="budget-schedule-fields-row">
            {PREDEFINED_RRULES.map(o => (
              <Button variant="unstyled"
                key={o.value}
                type="button"
                onClick={() => setPredefined(o.value)}
                className={`budget-schedule-fields-choice ${predefined === o.value ? "budget-schedule-fields-action-active" : "budget-schedule-fields-action-inactive"}`}
              >
                {o.label}
              </Button>
            ))}
          </div>
        </div>
      ) : (
        <div>
          <label htmlFor="budget-custom-days" className={LABEL_CLS}>Refresh every</label>
          <div className="budget-schedule-fields-row-centered">
            <Input variant="unstyled"
              id="budget-custom-days"
              type="number"
              min="1"
              step="1"
              value={customDays}
              onChange={e => setCustomDays(e.target.value)}
              className="budget-schedule-fields-budget-custom-days"
              placeholder="14"
            />
            <span className="secondary-text">days</span>
          </div>
          {parseInt(customDays, 10) > 0 && (
            <p className="budget-schedule-fields-caption">
              Resets every {customDays} day{parseInt(customDays, 10) !== 1 ? 's' : ''}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

export function BudgetRecurrenceSelect({ rrule, setRrule }: BudgetRecurrenceSelectProps) {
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
