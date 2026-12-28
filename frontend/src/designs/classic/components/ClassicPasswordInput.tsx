import { Eye,EyeOff } from 'lucide-react'
import { Button } from '../../../ui/atoms/Button'
import { Input } from '../../../ui/atoms/Input'
import type { PasswordInputModel } from '../../../ui/atoms/usePasswordInputController'

export function ClassicPasswordInput({
  wrapperClassName,
  props,
  show,
  className,
  setShow,
}: PasswordInputModel) {
  return (
    <div className={`relative ${wrapperClassName}`}>
      <Input variant="unstyled"
        {...props}
        type={show ? 'text' : 'password'}
        className={`pr-10 ${className}`}
      />
      <Button variant="unstyled"
        type="button"
        tabIndex={-1}
        onClick={() => setShow((v) => !v)}
        aria-label={show ? 'Hide password' : 'Show password'}
        className="absolute right-3 top-1/2 -translate-y-1/2 z-10 text-fg-muted hover:text-fg focus:outline-none"
      >
        {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </Button>
    </div>
  )
}
