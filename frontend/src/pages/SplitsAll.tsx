import { SplitDrawer } from '../components/drawers/SplitDrawer'
import { ClassicSplitsAllPage } from '../designs/classic/pages/ClassicSplitsAllPage'
import { useDesign } from '../designs/context'
import { useSplitsAllPageController } from '../features/splits/useSplitsAllPageController'

export default function SplitsAll(props: Parameters<typeof useSplitsAllPageController>[0]) {
  const model = useSplitsAllPageController(props)
  const { renderers } = useDesign()
  const View = renderers?.SplitsAllPage ?? ClassicSplitsAllPage
  const { selectedSplitId, setSelectedSplitId } = model
  return (
    <>
      <View {...model} />
      {!model.isLoading && !model.isError && (
        <SplitDrawer splitId={selectedSplitId} onClose={() => setSelectedSplitId(null)} />
      )}
    </>
  )
}

export function SplitsPendingPage() {
  return <SplitsAll mode="pending" />
}

export function SplitsHistoryPage() {
  return <SplitsAll mode="all" />
}
