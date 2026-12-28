import { usePasswordInputController } from './usePasswordInputController'
import { Eye, EyeOff } from 'lucide-react'
import { Button } from './Button'
import { Input } from './Input'
import type { PasswordInputModel } from './usePasswordInputController'

export function PasswordInput(props: Parameters<typeof usePasswordInputController>[0]) {
  const model = usePasswordInputController(props)

  return <PasswordInputContent {...model} />
}

function PasswordInputContent({
  wrapperClassName,
  props,
  show,
  className,
  setShow,
}: PasswordInputModel) {
  return (
    <div className={`password-field ${wrapperClassName}`}>
      <Input variant="unstyled"
        {...props}
        type={show ? 'text' : 'password'}
        className={`password-control ${className}`}
      />
      <Button variant="unstyled"
        type="button"
        tabIndex={-1}
        onClick={() => setShow((v) => !v)}
        aria-label={show ? 'Hide password' : 'Show password'}
        className="password-toggle"
      >
        {show ? <EyeOff className="password-toggle-icon" /> : <Eye className="password-toggle-icon" />}
      </Button>
    </div>
  )
}
