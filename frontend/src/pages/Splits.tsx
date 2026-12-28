import { useRenderer } from '../designs/useRenderer'
import { useSplitsPageController } from '../features/splits/useSplitsPageController'
import { ClassicSplitsPage } from '../designs/classic/pages/ClassicSplitsPage'

export default function Splits() {
  const model = useSplitsPageController()
  const View = useRenderer('SplitsPage', ClassicSplitsPage)
  return <View {...model} />
}
