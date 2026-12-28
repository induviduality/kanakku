import { useNavigate } from '@tanstack/react-router'
import { useRef,useState } from 'react'
import { useAccounts } from '../../api/accounts'
import { useUploadPdf } from '../../api/imports'

export function useImportUploadPageController() {
  const navigate = useNavigate()
  const { data: accounts = [] } = useAccounts()
  const uploadMutation = useUploadPdf()

  const [accountId, setAccountId] = useState('')
  const [password, setPassword] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [dragging, setDragging] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!file) return
    uploadMutation.mutate(
      { file, password: password || undefined, accountId: accountId || undefined },
      { onSuccess: (batch) => navigate({ to: `/imports/${batch.id}` }) },
    )
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragging(false)
    const dropped = e.dataTransfer.files[0]
    if (dropped?.name.toLowerCase().endsWith('.pdf')) setFile(dropped)
  }
  return {
    handleSubmit,
    fileRef,
    setDragging,
    handleDrop,
    dragging,
    file,
    setFile,
    accountId,
    setAccountId,
    accounts,
    password,
    setPassword,
    uploadMutationFailed: uploadMutation.isError,
    uploadMutationPending: uploadMutation.isPending,
  }
}

export type ImportUploadPageModel = ReturnType<typeof useImportUploadPageController>
