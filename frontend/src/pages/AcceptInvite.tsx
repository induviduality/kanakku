import { ClassicAcceptInvitePage } from '../designs/classic/pages/ClassicAcceptInvitePage'
import { useDesign } from '../designs/context'
import { useAcceptInvitePageController } from '../features/auth/useAcceptInvitePageController'

export default function AcceptInvite() {
  const model = useAcceptInvitePageController()
  const { renderers } = useDesign()
  const View = renderers?.AcceptInvitePage ?? ClassicAcceptInvitePage
  return <View {...model} />
}
