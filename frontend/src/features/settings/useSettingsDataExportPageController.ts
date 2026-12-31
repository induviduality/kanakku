import { useState } from 'react'
import { useGetExportJob,useTriggerExport } from '../../api/portability'

export function useSettingsDataExportPageController() {
  const [jobId, setJobId] = useState<string | null>(null)
  const trigger = useTriggerExport()
  const { data: job } = useGetExportJob(jobId)

  const status = job?.status ?? null

  async function handleExport() {
    const result = await trigger.mutateAsync()
    setJobId(result.id)
  }

  const downloadUrl = jobId ? `/api/v1/export/${jobId}/download` : null
  return {
    handleExport,
    triggerPending: trigger.isPending,
    status,
    downloadUrl,
    job,
  }
}

export type SettingsDataExportPageModel = ReturnType<typeof useSettingsDataExportPageController>
