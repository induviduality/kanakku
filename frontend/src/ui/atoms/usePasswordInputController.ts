import { useState } from 'react'

interface PasswordInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  wrapperClassName?: string
}

export function usePasswordInputController({ className = '', wrapperClassName = '', ...props }: PasswordInputProps) {
  const [show, setShow] = useState(false)
  return {
    wrapperClassName,
    props,
    show,
    className,
    setShow,
  }
}

export type PasswordInputModel = ReturnType<typeof usePasswordInputController>
