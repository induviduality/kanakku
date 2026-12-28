import { useRenderer } from '../designs/useRenderer'
import { useDisputesPageController } from '../features/disputes/useDisputesPageController'
import { ClassicDisputesPage } from '../designs/classic/pages/ClassicDisputesPage'

export default function Disputes() {
  const model = useDisputesPageController()
  const View = useRenderer('DisputesPage', ClassicDisputesPage)
  return <View {...model} />
}
