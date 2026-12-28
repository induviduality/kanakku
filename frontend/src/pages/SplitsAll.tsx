import { useRenderer } from '../designs/useRenderer'
import { useSplitsAllPageController } from '../features/splits/useSplitsAllPageController'
import { ClassicSplitsAllPage } from '../designs/classic/pages/ClassicSplitsAllPage'

export default function SplitsAll(props: Parameters<typeof useSplitsAllPageController>[0]) {
  const model = useSplitsAllPageController(props)
  const View = useRenderer('SplitsAllPage', ClassicSplitsAllPage)
  return <View {...model} />
}

export function SplitsPendingPage() {
  return <SplitsAll mode="pending" />
}

export function SplitsHistoryPage() {
  return <SplitsAll mode="all" />
}
