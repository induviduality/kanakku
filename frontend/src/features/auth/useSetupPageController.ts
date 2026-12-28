import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useSetup } from '../../api/auth'

export function useSetupPageController() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate()
  const setup = useSetup()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    try {
      await setup.mutateAsync({ email, password })
      await navigate({ to: '/' })
    } catch {
      // error displayed via setup.isError
    }
  }
  return {
    handleSubmit,
    email,
    setEmail,
    password,
    setPassword,
    setupFailed: setup.isError,
    setupPending: setup.isPending,
  }
}

export type SetupPageModel = ReturnType<typeof useSetupPageController>
