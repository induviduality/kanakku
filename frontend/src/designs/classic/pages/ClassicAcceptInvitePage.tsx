import { PasswordInput } from '../../../components/PasswordInput'
import type { AcceptInvitePageModel } from '../../../features/auth/useAcceptInvitePageController'
import { Button } from '../../../ui/atoms/Button'
import { Input } from '../../../ui/atoms/Input'
import { FormField } from '../../../ui/molecules/FormField'
import { GuestLayout } from '../../../ui/templates/GuestLayout'

export function ClassicAcceptInvitePage({
  token,
  inviteQueryData,
  inviteQueryError,
  inviteQueryFailed,
  inviteQueryLoading,
  handleSubmit,
  email,
  setEmail,
  password,
  setPassword,
  acceptFailed,
  acceptPending,
}: AcceptInvitePageModel) {

  if (!token) {
    return (
      <GuestLayout card={false}>
        <p className="text-gray-600">Missing invite token.</p>
      </GuestLayout>
    )
  }

  if (inviteQueryLoading) {
    return (
      <GuestLayout card={false}>
        <p className="text-gray-500">Loading invite…</p>
      </GuestLayout>
    )
  }

  if (inviteQueryFailed) {
    const status = (inviteQueryError as unknown as { status?: number }).status
    const message =
      status === 410 ? 'This invite has expired or already been used.' : 'Invite not found.'
    return (
      <GuestLayout card={false}>
        <p role="alert" className="text-red-600">
          {message}
        </p>
      </GuestLayout>
    )
  }

  return (
    <GuestLayout>
      <h1 className="text-2xl font-bold text-gray-900">Accept invite</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <FormField label="Email" htmlFor="email">
          <Input variant="unstyled"
            id="email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            readOnly={!!inviteQueryData?.email}
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 read-only:bg-gray-50"
          />
        </FormField>

        <FormField label="Password" htmlFor="password">
          <PasswordInput
            id="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            wrapperClassName="mt-1"
          />
        </FormField>

        {acceptFailed && (
          <p role="alert" className="text-sm text-red-600">
            Could not accept invite. Please try again.
          </p>
        )}

        <Button variant="unstyled"
          type="submit"
          disabled={acceptPending}
          className="w-full rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {acceptPending ? 'Creating account…' : 'Create account'}
        </Button>
      </form>
    </GuestLayout>
  )
}
