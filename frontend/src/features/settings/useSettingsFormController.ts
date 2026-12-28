import { useEffect,useState } from 'react'
import type { SettingsPatch,UserSettings } from '../../api/settings'

const CURRENCIES = ['INR', 'USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'SGD']
const TIMEZONES = [
  'Asia/Kolkata',
  'Asia/Singapore',
  'America/New_York',
  'America/Los_Angeles',
  'America/Chicago',
  'Europe/London',
  'Europe/Paris',
  'Australia/Sydney',
  'UTC',
]
const DATE_FORMATS = ['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD']
const NUMBER_FORMATS = ['en-IN', 'en-US', 'en-GB', 'de-DE']

interface Props {
  settings?: UserSettings
  onSave: (patch: SettingsPatch) => Promise<void>
  isSaving: boolean
}

export function useSettingsFormController({ settings, onSave, isSaving }: Props) {
  const [currency, setCurrency] = useState(settings?.primary_currency ?? '')
  const [timezone, setTimezone] = useState(settings?.timezone ?? '')
  const [dateFormat, setDateFormat] = useState(settings?.date_format ?? '')
  const [numberFormat, setNumberFormat] = useState(settings?.number_format ?? '')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!settings) return
    setCurrency(settings.primary_currency)
    setTimezone(settings.timezone)
    setDateFormat(settings.date_format)
    setNumberFormat(settings.number_format)
  }, [settings])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    await onSave({
      primary_currency: currency,
      timezone,
      date_format: dateFormat,
      number_format: numberFormat,
    })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return {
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
  }
}

export type SettingsFormModel = ReturnType<typeof useSettingsFormController>
