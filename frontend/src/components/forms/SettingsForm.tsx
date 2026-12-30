import type { SettingsFormModel } from '../../features/settings/useSettingsFormController'
import { useSettingsFormController } from '../../features/settings/useSettingsFormController'
import { Button } from '../../ui/atoms/Button'
import { Select } from '../../ui/atoms/Select'
import { FormField } from '../../ui/molecules/FormField'

export default function SettingsForm(props: Parameters<typeof useSettingsFormController>[0]) {
  const model = useSettingsFormController(props)
  return <SettingsFormView model={model} />
}

export function SettingsFormView({ model }: { model: SettingsFormModel }) {

  return <SettingsFormContent {...model} />
}

function SettingsFormContent({
  handleSubmit,
  currency,
  setCurrency,
  CURRENCIES,
  timezone,
  setTimezone,
  TIMEZONES,
  dateFormat,
  setDateFormat,
  DATE_FORMATS,
  numberFormat,
  setNumberFormat,
  NUMBER_FORMATS,
  isSaving,
  saved,
}: SettingsFormModel) {
  return (
    <form onSubmit={handleSubmit} className="settings-form-form">
      <FormField label="Primary currency" htmlFor="currency">
        <Select variant="unstyled"
          id="currency"
          value={currency}
          onChange={(e) => setCurrency(e.target.value)}
          className="field-control-block"
        >
          {CURRENCIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </Select>
      </FormField>

      <FormField label="Timezone" htmlFor="timezone">
        <Select variant="unstyled"
          id="timezone"
          value={timezone}
          onChange={(e) => setTimezone(e.target.value)}
          className="field-control-block"
        >
          {TIMEZONES.map((tz) => (
            <option key={tz} value={tz}>{tz}</option>
          ))}
        </Select>
      </FormField>

      <FormField label="Date format" htmlFor="date-format">
        <Select variant="unstyled"
          id="date-format"
          value={dateFormat}
          onChange={(e) => setDateFormat(e.target.value)}
          className="field-control-block"
        >
          {DATE_FORMATS.map((f) => (
            <option key={f} value={f}>{f}</option>
          ))}
        </Select>
      </FormField>

      <FormField label="Number format" htmlFor="number-format">
        <Select variant="unstyled"
          id="number-format"
          value={numberFormat}
          onChange={(e) => setNumberFormat(e.target.value)}
          className="field-control-block"
        >
          {NUMBER_FORMATS.map((f) => (
            <option key={f} value={f}>{f}</option>
          ))}
        </Select>
      </FormField>

      <div className="inline-content-regular">
        <Button variant="unstyled"
          type="submit"
          disabled={isSaving}
          className="settings-form-action"
        >
          {isSaving ? 'Saving…' : 'Save settings'}
        </Button>
        {saved && <span className="settings-form-text">Saved!</span>}
      </div>
    </form>
  )
}
