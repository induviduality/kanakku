import { useState } from 'react'
import { useGetLLMActivity } from '../../api/settings'

const OPERATIONS = ['', 'suggest_category', 'match_gpay_to_bank']

const BACKENDS = ['', 'ollama', 'none']

export function useSettingsLLMActivityPageController() {
  const [operation, setOperation] = useState('')
  const [backend, setBackend] = useState('')

  const { data: logs, isLoading, isError } = useGetLLMActivity({
    operation: operation || undefined,
    backend: backend || undefined,
  })
  return {
    operation,
    setOperation,
    OPERATIONS,
    backend,
    setBackend,
    BACKENDS,
    isLoading,
    isError,
    logs,
  }
}

export type SettingsLLMActivityPageModel = ReturnType<typeof useSettingsLLMActivityPageController>
