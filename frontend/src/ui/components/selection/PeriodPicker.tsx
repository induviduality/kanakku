import { usePeriodPickerController } from '../../../features/period/usePeriodPickerController'
import * as Popover from '@radix-ui/react-popover'
import { useState } from 'react'
import { DayPicker } from 'react-day-picker'
import type { PeriodPickerModel } from '../../../features/period/usePeriodPickerController'
import type { PeriodMode, PeriodSelection } from '../../../lib/period'
import { Button } from '../../atoms/Button'
import { ChevronIcon } from '../../atoms/ChevronIcon'
import { Select } from '../../atoms/Select'

export default function PeriodPicker(props: Parameters<typeof usePeriodPickerController>[0]) {
  const model = usePeriodPickerController(props)

  return <PeriodPickerContent {...model} />
}

// ── helpers ──────────────────────────────────────────────────────────────────

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

const MODE_OPTIONS: { value: PeriodMode; label: string }[] = [
  { value: 'week',    label: 'Week' },
  { value: 'month',   label: 'Month' },
  { value: 'quarter', label: 'Quarter' },
  { value: 'year',    label: 'Year' },
  { value: 'custom',  label: 'Custom range' },
]

function toMonday(d: Date): Date {
  const day = d.getDay()
  const diff = day === 0 ? -6 : 1 - day
  const m = new Date(d)
  m.setDate(d.getDate() + diff)
  m.setHours(0, 0, 0, 0)
  return m
}

// ── shared year nav ───────────────────────────────────────────────────────────

function YearNav({ year, onPrev, onNext }: { year: number; onPrev: () => void; onNext: () => void }) {
  return (
    <div className="period-year-nav">
      <Button variant="unstyled" onClick={onPrev} className="period-nav-button">
        <ChevronIcon direction="left" />
      </Button>
      <span className="period-nav-label">{year}</span>
      <Button variant="unstyled" onClick={onNext} className="period-nav-button">
        <ChevronIcon direction="right" />
      </Button>
    </div>
  )
}

// ── week picker ───────────────────────────────────────────────────────────────

function WeekPicker({ current, onSelect }: { current: PeriodSelection; onSelect: (s: PeriodSelection) => void }) {
  const today = new Date()
  const [viewYear, setViewYear] = useState(current.weekOf?.getFullYear() ?? today.getFullYear())
  const [viewMonth, setViewMonth] = useState(current.weekOf?.getMonth() ?? today.getMonth())
  const selectedMonday = current.weekOf ? toMonday(current.weekOf) : toMonday(today)

  function prevMonth() {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1) }
    else setViewMonth(m => m - 1)
  }
  function nextMonth() {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1) }
    else setViewMonth(m => m + 1)
  }

  const firstDay = new Date(viewYear, viewMonth, 1)
  const startDay = toMonday(firstDay)
  const days: Date[] = []
  for (let i = 0; i < 42; i++) {
    const d = new Date(startDay)
    d.setDate(startDay.getDate() + i)
    days.push(d)
  }
  const weeks: Date[][] = []
  for (let i = 0; i < 6; i++) weeks.push(days.slice(i * 7, i * 7 + 7))

  return (
    <div className="period-week">
      <div className="period-month-nav">
        <Button variant="unstyled" onClick={prevMonth} className="period-nav-button">
          <ChevronIcon direction="left" />
        </Button>
        <span className="period-nav-label">{MONTHS[viewMonth]} {viewYear}</span>
        <Button variant="unstyled" onClick={nextMonth} className="period-nav-button">
          <ChevronIcon direction="right" />
        </Button>
      </div>
      <div className="period-weekdays">
        {['M','T','W','T','F','S','S'].map((d, i) => (
          <div key={i} className="period-weekday">{d}</div>
        ))}
      </div>
      {weeks.map((week, wi) => {
        const monday = toMonday(week[0])
        const sel = monday.toDateString() === selectedMonday.toDateString()
        return (
          <Button variant="unstyled"
            key={wi}
            onClick={() => onSelect({ mode: 'week', weekOf: monday })}
            className="period-week-option" data-selected={sel}
          >
            {week.map((day, di) => (
              <div key={di} className="period-day" data-outside={day.getMonth() !== viewMonth} data-start={sel && di === 0}>
                {day.getDate()}
              </div>
            ))}
          </Button>
        )
      })}
    </div>
  )
}

// ── month picker ──────────────────────────────────────────────────────────────

function MonthPicker({ current, onSelect }: { current: PeriodSelection; onSelect: (s: PeriodSelection) => void }) {
  const now = new Date()
  const [year, setYear] = useState(current.year ?? now.getFullYear())
  const selYear = current.mode === 'month' ? (current.year ?? now.getFullYear()) : -1
  const selMonth = current.mode === 'month' ? (current.month ?? (now.getMonth() + 1)) : -1

  return (
    <div className="period-grid">
      <YearNav year={year} onPrev={() => setYear(y => y - 1)} onNext={() => setYear(y => y + 1)} />
      <div className="period-options">
        {MONTHS.map((m, i) => {
          const isSel = year === selYear && i + 1 === selMonth
          return (
            <Button variant="unstyled" key={m} onClick={() => onSelect({ mode: 'month', year, month: i + 1 })}
              className="period-option" data-selected={isSel}>
              {m}
            </Button>
          )
        })}
      </div>
    </div>
  )
}

// ── quarter picker ────────────────────────────────────────────────────────────

function QuarterPicker({ current, onSelect }: { current: PeriodSelection; onSelect: (s: PeriodSelection) => void }) {
  const now = new Date()
  const [year, setYear] = useState(current.year ?? now.getFullYear())
  const selYear = current.mode === 'quarter' ? (current.year ?? now.getFullYear()) : -1
  const selQ = current.mode === 'quarter' ? (current.quarter ?? Math.ceil((now.getMonth() + 1) / 3)) : -1

  const QUARTERS = [
    { q: 1, label: 'Q1', sub: 'Jan – Mar' },
    { q: 2, label: 'Q2', sub: 'Apr – Jun' },
    { q: 3, label: 'Q3', sub: 'Jul – Sep' },
    { q: 4, label: 'Q4', sub: 'Oct – Dec' },
  ]

  return (
    <div className="period-grid">
      <YearNav year={year} onPrev={() => setYear(y => y - 1)} onNext={() => setYear(y => y + 1)} />
      <div className="period-quarter-options">
        {QUARTERS.map(({ q, label, sub }) => {
          const isSel = year === selYear && q === selQ
          return (
            <Button variant="unstyled" key={q} onClick={() => onSelect({ mode: 'quarter', year, quarter: q })}
              className="period-quarter" data-selected={isSel}>
              <span className="period-quarter-label">{label}</span>
              <span className="period-quarter-subtitle">{sub}</span>
            </Button>
          )
        })}
      </div>
    </div>
  )
}

// ── year picker ───────────────────────────────────────────────────────────────

function YearPicker({ current, onSelect }: { current: PeriodSelection; onSelect: (s: PeriodSelection) => void }) {
  const now = new Date()
  const selYear = current.mode === 'year' ? (current.year ?? now.getFullYear()) : -1
  const center = selYear > 0 ? selYear : now.getFullYear()
  const [decadeStart, setDecadeStart] = useState(Math.floor(center / 10) * 10)
  const years = Array.from({ length: 12 }, (_, i) => decadeStart + i)

  return (
    <div className="period-grid">
      <YearNav
        year={decadeStart}
        onPrev={() => setDecadeStart(d => d - 10)}
        onNext={() => setDecadeStart(d => d + 10)}
      />
      <div className="period-options">
        {years.map((y) => (
          <Button variant="unstyled" key={y} onClick={() => onSelect({ mode: 'year', year: y })}
            className="period-option" data-selected={y === selYear}>
            {y}
          </Button>
        ))}
      </div>
    </div>
  )
}

// ── custom range picker ───────────────────────────────────────────────────────

function CustomRangePicker({ current, onSelect }: { current: PeriodSelection; onSelect: (s: PeriodSelection) => void }) {
  const [range, setRange] = useState<{ from?: Date; to?: Date }>({
    from: current.customStart,
    to: current.customEnd,
  })

  function handleSelect(r: { from?: Date; to?: Date } | undefined) {
    const next = r ?? {}
    setRange(next)
    if (next.from && next.to) {
      onSelect({ mode: 'custom', customStart: next.from, customEnd: next.to })
    }
  }

  return (
    <div>
      <DayPicker
        mode="range"
        selected={range as { from: Date; to?: Date }}
        onSelect={handleSelect as unknown as never}
        numberOfMonths={1}
        classNames={{
          root: 'rdp-root',
          months: 'period-calendar-months',
          month: 'period-calendar-month',
          month_caption: 'period-calendar-month-caption',
          caption_label: 'period-calendar-caption-label',
          nav: 'period-calendar-nav',
          button_previous: 'period-calendar-button-previous',
          button_next: 'period-calendar-button-next',
          month_grid: 'period-calendar-month-grid',
          weekdays: 'period-calendar-weekdays',
          weekday: 'period-calendar-weekday',
          weeks: 'period-calendar-weeks',
          week: 'period-calendar-week',
          day: 'period-calendar-day',
          day_button: 'period-calendar-day-button',
          selected: 'period-calendar-selected',
          range_start: 'period-calendar-range-start',
          range_end: 'period-calendar-range-end',
          range_middle: 'period-calendar-range-middle',
          today: 'period-calendar-today',
          outside: 'period-calendar-outside',
          disabled: 'period-calendar-disabled',
          chevron: 'period-calendar-chevron',
        }}
      />
      {range.from && !range.to && (
        <p className="period-range-hint">Select end date</p>
      )}
    </div>
  )
}

function PeriodPickerContent({
  open,
  handleOpenChange,
  setDraftMode,
  selection,
  shortLabel,
  draftMode,
  handleSelect,
}: PeriodPickerModel) {

  return (
    <Popover.Root open={open} onOpenChange={handleOpenChange}>
      <Popover.Trigger asChild>
        <Button variant="unstyled" className="period-trigger">
          <svg className="period-calendar-icon" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span className="period-trigger-label">{shortLabel}</span>
          <svg className="period-chevron" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </Button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={8}
          className="period-popover"
        >
          {/* Mode dropdown */}
          <div className="period-mode">
            <Select
              value={draftMode}
              onChange={(e) => setDraftMode(e.target.value as PeriodMode)}
              className="period-mode-select"
            >
              {MODE_OPTIONS.map(({ value, label }) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </Select>
          </div>

          {/* Period-specific picker */}
          {draftMode === 'week'    && <WeekPicker    current={selection} onSelect={handleSelect} />}
          {draftMode === 'month'   && <MonthPicker   current={selection} onSelect={handleSelect} />}
          {draftMode === 'quarter' && <QuarterPicker current={selection} onSelect={handleSelect} />}
          {draftMode === 'year'    && <YearPicker    current={selection} onSelect={handleSelect} />}
          {draftMode === 'custom'  && <CustomRangePicker current={selection} onSelect={handleSelect} />}

          <Popover.Arrow className="period-popover-arrow" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
