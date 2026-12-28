import { PasswordInput } from '../../../components/PasswordInput'
import type { LoginPageModel } from '../../../features/auth/useLoginPageController'
import { DEV_MODE } from '../../../lib/dev-mode'
import { Button } from '../../../ui/atoms/Button'
import { Input } from '../../../ui/atoms/Input'
import { FormField } from '../../../ui/molecules/FormField'
import { GuestLayout } from '../../../ui/templates/GuestLayout'

export function ClassicLoginPage({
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
      <h1 className="text-2xl font-bold text-gray-900">Sign in</h1>

      {DEV_MODE === 'seeded' && (
        <p className="rounded-md bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-800">
          Dev mode — credentials pre-filled
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <FormField label="Email" htmlFor="email">
          <Input variant="unstyled"
            id="email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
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

        {loginFailed && (
          <p role="alert" className="text-sm text-red-600">
            Invalid email or password.
          </p>
        )}

        <Button variant="unstyled"
          type="submit"
          disabled={loginPending}
          className="w-full rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {loginPending ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
    </GuestLayout>
  )
}
