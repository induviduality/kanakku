import { useRenderer } from '../designs/useRenderer'
import { useSplitDetailPageController } from '../features/splits/useSplitDetailPageController'
import { ClassicSplitDetailPage } from '../designs/classic/pages/ClassicSplitDetailPage'

export default function SplitDetail() {
  const model = useSplitDetailPageController()
  const View = useRenderer('SplitDetailPage', ClassicSplitDetailPage)
  return <View {...model} />
}
