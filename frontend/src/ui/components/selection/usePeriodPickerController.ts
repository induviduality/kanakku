import { useState } from 'react'
import type { PeriodMode,PeriodSelection } from '../../../lib/period'

// ── main PeriodPicker ─────────────────────────────────────────────────────────

interface PeriodPickerProps {
  selection: PeriodSelection
  shortLabel: string
  onChange: (s: PeriodSelection) => void
}

export function usePeriodPickerController({ selection, shortLabel, onChange }: PeriodPickerProps) {
  const [open, setOpen] = useState(false)
  const [draftMode, setDraftMode] = useState<PeriodMode>(selection.mode)

  function handleSelect(s: PeriodSelection) {
    onChange(s)
    if (s.mode !== 'custom' || (s.customStart && s.customEnd)) {
      setOpen(false)
    }
  }
  function handleOpenChange(next: boolean) {
    setOpen(next)
    if (next) setDraftMode(selection.mode)
  }

  return {
    open,
    handleOpenChange,
    setDraftMode,
    selection,
    shortLabel,
    draftMode,
    handleSelect,
  }
}

export type PeriodPickerModel = ReturnType<typeof usePeriodPickerController>
