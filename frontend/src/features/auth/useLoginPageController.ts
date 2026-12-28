import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useLogin } from '../../api/auth'
import { DEV_EMAIL,DEV_MODE,DEV_PASSWORD } from '../../lib/dev-mode'

export function useLoginPageController() {
  const [email, setEmail] = useState(DEV_MODE === 'seeded' ? DEV_EMAIL : '')
  const [password, setPassword] = useState(DEV_MODE === 'seeded' ? DEV_PASSWORD : '')
  const navigate = useNavigate()
  const login = useLogin()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    try {
      await login.mutateAsync({ email, password })
      await navigate({ to: '/' })
    } catch {
      // error displayed via login.isError
    }
  }
  return {
    handleSubmit,
    email,
    setEmail,
    password,
    setPassword,
    loginFailed: login.isError,
    loginPending: login.isPending,
  }
}

export type LoginPageModel = ReturnType<typeof useLoginPageController>
