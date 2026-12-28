import { ClassicSplitDetailPage } from '../designs/classic/pages/ClassicSplitDetailPage'
import { useDesign } from '../designs/context'
import { useSplitDetailPageController } from '../features/splits/useSplitDetailPageController'

export default function SplitDetail() {
  const model = useSplitDetailPageController()
  const { renderers } = useDesign()
  const View = renderers?.SplitDetailPage ?? ClassicSplitDetailPage
  return <View {...model} />
}
