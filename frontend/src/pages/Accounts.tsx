import { useRenderer } from '../designs/useRenderer'
import { useAccountsPageController } from '../features/accounts/useAccountsPageController'
import { ClassicAccountsPage } from '../designs/classic/pages/ClassicAccountsPage'

export default function Accounts() {
  const model = useAccountsPageController()
  const View = useRenderer('AccountsPage', ClassicAccountsPage)
  return <View {...model} />
}
