import { AccountDrawer } from '../components/drawers/AccountDrawer'
import { ClassicAccountsPage } from '../designs/classic/pages/ClassicAccountsPage'
import { useDesign } from '../designs/context'
import { useAccountsPageController } from '../features/accounts/useAccountsPageController'

export default function Accounts() {
  const model = useAccountsPageController()
  const { renderers } = useDesign()
  const View = renderers?.AccountsPage ?? ClassicAccountsPage
  const { drawerAccount, setDrawerAccount } = model
  return (
    <>
      <View {...model} />
      <AccountDrawer account={drawerAccount} onClose={() => setDrawerAccount(null)} />
    </>
  )
}
