import { useAcceptInvitePageController } from '../features/auth/useAcceptInvitePageController'
import { PasswordInput } from '../ui/atoms/PasswordInput'
import type { AcceptInvitePageModel } from '../features/auth/useAcceptInvitePageController'
import { Button } from '../ui/atoms/Button'
import { Input } from '../ui/atoms/Input'
import { FormField } from '../ui/molecules/FormField'
import { GuestLayout } from '../ui/templates/GuestLayout'

export default function AcceptInvite() {
  const model = useAcceptInvitePageController()

  return <AcceptInvitePageContent {...model} />
}

function AcceptInvitePageContent({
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
        <p className="accept-invite-text">Missing invite token.</p>
      </GuestLayout>
    )
  }

  if (inviteQueryLoading) {
    return (
      <GuestLayout card={false}>
        <p className="muted-text">Loading invite…</p>
      </GuestLayout>
    )
  }

  if (inviteQueryFailed) {
    const status = (inviteQueryError as unknown as { status?: number }).status
    const message =
      status === 410 ? 'This invite has expired or already been used.' : 'Invite not found.'
    return (
      <GuestLayout card={false}>
        <p role="alert" className="accept-invite-text-danger">
          {message}
        </p>
      </GuestLayout>
    )
  }

  return (
    <GuestLayout>
      <h1 className="section-heading">Accept invite</h1>

      <form onSubmit={handleSubmit} className="form-stack">
        <FormField label="Email" htmlFor="email">
          <Input variant="unstyled"
            id="email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            readOnly={!!inviteQueryData?.email}
            className="accept-invite-email"
          />
        </FormField>

        <FormField label="Password" htmlFor="password">
          <PasswordInput
            id="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="accept-invite-password"
            wrapperClassName="mt-1"
          />
        </FormField>

        {acceptFailed && (
          <p role="alert" className="form-error">
            Could not accept invite. Please try again.
          </p>
        )}

        <Button variant="unstyled"
          type="submit"
          disabled={acceptPending}
          className="submit-action-wide"
        >
          {acceptPending ? 'Creating account…' : 'Create account'}
        </Button>
      </form>
    </GuestLayout>
  )
}
