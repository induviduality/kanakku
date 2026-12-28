import { useRenderer } from '../designs/useRenderer'
import { usePayeesPageController } from '../features/payees/usePayeesPageController'
import { ClassicPayeesPage } from '../designs/classic/pages/ClassicPayeesPage'

export default function Payees() {
  const model = usePayeesPageController()
  const View = useRenderer('PayeesPage', ClassicPayeesPage)
  return <View {...model} />
}
