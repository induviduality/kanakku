import { useRef,useState } from 'react'
import { useImportArchive } from '../../api/portability'

export function useSettingsDataImportPageController() {
  const fileRef = useRef<HTMLInputElement>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [result, setResult] = useState<{ total_records: number; imported_tables: Record<string, number> } | null>(null)
  const importMutation = useImportArchive()

  async function handleImport() {
    if (!selectedFile) return
    const data = await importMutation.mutateAsync(selectedFile)
    setResult(data)
    setSelectedFile(null)
    if (fileRef.current) fileRef.current.value = ''
  }
  return {
    fileRef,
    setSelectedFile,
    selectedFile,
    handleImport,
    importMutationError: importMutation.error,
    importMutationPending: importMutation.isPending,
    result,
  }
}

export type SettingsDataImportPageModel = ReturnType<typeof useSettingsDataImportPageController>
