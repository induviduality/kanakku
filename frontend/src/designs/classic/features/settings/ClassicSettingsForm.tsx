import type { SettingsFormModel } from '../../../../features/settings/useSettingsFormController'
import { Button } from '../../../../ui/atoms/Button'
import { Select } from '../../../../ui/atoms/Select'
import { FormField } from '../../../../ui/molecules/FormField'

export function ClassicSettingsForm({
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
    <form onSubmit={handleSubmit} className="space-y-6 max-w-lg">
      <FormField label="Primary currency" htmlFor="currency">
        <Select variant="unstyled"
          id="currency"
          value={currency}
          onChange={(e) => setCurrency(e.target.value)}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {NUMBER_FORMATS.map((f) => (
            <option key={f} value={f}>{f}</option>
          ))}
        </Select>
      </FormField>

      <div className="flex items-center gap-3">
        <Button variant="unstyled"
          type="submit"
          disabled={isSaving}
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {isSaving ? 'Saving…' : 'Save settings'}
        </Button>
        {saved && <span className="text-sm text-green-600">Saved!</span>}
      </div>
    </form>
  )
}
