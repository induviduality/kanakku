import { ClassicDisputesPage } from '../designs/classic/pages/ClassicDisputesPage'
import { useDesign } from '../designs/context'
import { useDisputesPageController } from '../features/disputes/useDisputesPageController'

export default function Disputes() {
  const model = useDisputesPageController()
  const { renderers } = useDesign()
  const View = renderers?.DisputesPage ?? ClassicDisputesPage
  return <View {...model} />
}
