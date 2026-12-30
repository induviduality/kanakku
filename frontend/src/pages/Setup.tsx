import { useSetupPageController } from '../features/auth/useSetupPageController'
import { PasswordInput } from '../ui/atoms/PasswordInput'
import type { SetupPageModel } from '../features/auth/useSetupPageController'
import { Button } from '../ui/atoms/Button'
import { Input } from '../ui/atoms/Input'
import { FormField } from '../ui/molecules/FormField'
import { GuestLayout } from '../ui/templates/GuestLayout'

export default function Setup() {
  const model = useSetupPageController()

  return <SetupPageContent {...model} />
}

function SetupPageContent({
  handleSubmit,
  email,
  setEmail,
  password,
  setPassword,
  setupFailed,
  setupPending,
}: SetupPageModel) {

  return (
    <GuestLayout>
      <h1 className="section-heading">Set up Kanakku</h1>
      <p className="secondary-text">Create your admin account to get started.</p>

      <form onSubmit={handleSubmit} className="form-stack">
        <FormField label="Email" htmlFor="email">
          <Input variant="unstyled"
            id="email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="field-control-focus"
          />
        </FormField>

        <FormField label="Password" htmlFor="password">
          <PasswordInput
            id="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="setup-password"
            wrapperClassName="mt-1"
          />
        </FormField>

        {setupFailed && (
          <p role="alert" className="form-error">
            Setup failed. Please try again.
          </p>
        )}

        <Button variant="unstyled"
          type="submit"
          disabled={setupPending}
          className="submit-action-wide"
        >
          {setupPending ? 'Creating account…' : 'Create account'}
        </Button>
      </form>
    </GuestLayout>
  )
}
