import { PayeeDrawer } from '../components/drawers/PayeeDrawer'
import { ClassicPayeesPage } from '../designs/classic/pages/ClassicPayeesPage'
import { useDesign } from '../designs/context'
import { usePayeesPageController } from '../features/payees/usePayeesPageController'

export default function Payees() {
  const model = usePayeesPageController()
  const { renderers } = useDesign()
  const View = renderers?.PayeesPage ?? ClassicPayeesPage
  const { drawerPayee, setDrawerPayee } = model
  return (
    <>
      <View {...model} />
      <PayeeDrawer payee={drawerPayee} onClose={() => setDrawerPayee(null)} />
    </>
  )
}
