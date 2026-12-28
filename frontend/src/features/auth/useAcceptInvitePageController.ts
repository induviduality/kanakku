import { useQuery } from '@tanstack/react-query'
import { useNavigate,useSearch } from '@tanstack/react-router'
import { useEffect,useState } from 'react'
import { fetchInviteInfo,useAcceptInvite } from '../../api/auth'

export function useAcceptInvitePageController() {
  const navigate = useNavigate()
  // strict: false lets us read search params without a typed route registration
  const search = useSearch({ strict: false }) as Record<string, string>
  const token = search.token ?? ''

  const inviteQuery = useQuery({
    queryKey: ['invite-info', token],
    queryFn: () => fetchInviteInfo(token),
    enabled: !!token,
    retry: false,
  })

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const accept = useAcceptInvite()

  // Pre-fill email once invite info loads
  useEffect(() => {
    if (inviteQuery.data?.email) {
      setEmail(inviteQuery.data.email)
    }
  }, [inviteQuery.data?.email])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    try {
      await accept.mutateAsync({ token, email, password })
      await navigate({ to: '/' })
    } catch {
      // error displayed via accept.isError
    }
  }
  return {
    token,
    inviteQueryData: inviteQuery.data,
    inviteQueryError: inviteQuery.error,
    inviteQueryFailed: inviteQuery.isError,
    inviteQueryLoading: inviteQuery.isLoading,
    handleSubmit,
    email,
    setEmail,
    password,
    setPassword,
    acceptFailed: accept.isError,
    acceptPending: accept.isPending,
  }
}

export type AcceptInvitePageModel = ReturnType<typeof useAcceptInvitePageController>
