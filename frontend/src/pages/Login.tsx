import { useLoginPageController } from '../features/auth/useLoginPageController'
import { PasswordInput } from '../ui/atoms/PasswordInput'
import type { LoginPageModel } from '../features/auth/useLoginPageController'
import { DEV_MODE } from '../lib/dev-mode'
import { Button } from '../ui/atoms/Button'
import { Input } from '../ui/atoms/Input'
import { FormField } from '../ui/molecules/FormField'
import { GuestLayout } from '../ui/templates/GuestLayout'

export default function Login() {
  const model = useLoginPageController()

  return <LoginPageContent {...model} />
}

function LoginPageContent({
  handleSubmit,
  email,
  setEmail,
  password,
  setPassword,
  loginFailed,
  loginPending,
}: LoginPageModel) {

  return (
    <GuestLayout>
      <h1 className="section-heading">Sign in</h1>

      {DEV_MODE === 'seeded' && (
        <p className="login-panel">
          Dev mode — credentials pre-filled
        </p>
      )}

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
            className="login-password"
            wrapperClassName="mt-1"
          />
        </FormField>

        {loginFailed && (
          <p role="alert" className="form-error">
            Invalid email or password.
          </p>
        )}

        <Button variant="unstyled"
          type="submit"
          disabled={loginPending}
          className="submit-action-wide"
        >
          {loginPending ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
    </GuestLayout>
  )
}
