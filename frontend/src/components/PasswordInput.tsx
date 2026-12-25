import { Input } from '../ui/atoms/Input'
import { Button } from '../ui/atoms/Button'
import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

interface PasswordInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  wrapperClassName?: string
}

export function PasswordInput({ className = '', wrapperClassName = '', ...props }: PasswordInputProps) {
  const [show, setShow] = useState(false)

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
