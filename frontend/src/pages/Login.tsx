import { useRenderer } from '../designs/useRenderer'
import { useLoginPageController } from '../features/auth/useLoginPageController'
import { ClassicLoginPage } from '../designs/classic/pages/ClassicLoginPage'

export default function Login() {
  const model = useLoginPageController()
  const View = useRenderer('LoginPage', ClassicLoginPage)
  return <View {...model} />
}
