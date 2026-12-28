import { ClassicLoginPage } from '../designs/classic/pages/ClassicLoginPage'
import { useDesign } from '../designs/context'
import { useLoginPageController } from '../features/auth/useLoginPageController'

export default function Login() {
  const model = useLoginPageController()
  const { renderers } = useDesign()
  const View = renderers?.LoginPage ?? ClassicLoginPage
  return <View {...model} />
}
