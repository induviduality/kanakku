import { useRenderer } from '../designs/useRenderer'
import { useAcceptInvitePageController } from '../features/auth/useAcceptInvitePageController'
import { ClassicAcceptInvitePage } from '../designs/classic/pages/ClassicAcceptInvitePage'

export default function AcceptInvite() {
  const model = useAcceptInvitePageController()
  const View = useRenderer('AcceptInvitePage', ClassicAcceptInvitePage)
  return <View {...model} />
}
