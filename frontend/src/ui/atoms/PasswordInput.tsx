import { ClassicPasswordInput } from '../../designs/classic/components/ClassicPasswordInput'
import { useDesign } from '../../designs/context'
import { usePasswordInputController } from './usePasswordInputController'

export function PasswordInput(props: Parameters<typeof usePasswordInputController>[0]) {
  const model = usePasswordInputController(props)
  const { renderers } = useDesign()
  const View = renderers?.PasswordInput ?? ClassicPasswordInput
  return <View {...model} />
}
