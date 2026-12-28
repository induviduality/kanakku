import { useRenderer } from '../designs/useRenderer'
import { useEarmarksPageController } from '../features/earmarks/useEarmarksPageController'
import { ClassicEarmarksPage } from '../designs/classic/pages/ClassicEarmarksPage'

export default function Earmarks() {
  const model = useEarmarksPageController()
  const View = useRenderer('EarmarksPage', ClassicEarmarksPage)
  return <View {...model} />
}
