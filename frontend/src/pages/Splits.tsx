import { SplitDrawer } from '../components/drawers/SplitDrawer'
import { CreateSplitDrawer } from '../components/drawers/CreateSplitDrawer'
import { ClassicSplitsPage } from '../designs/classic/pages/ClassicSplitsPage'
import { useDesign } from '../designs/context'
import { useSplitsPageController } from '../features/splits/useSplitsPageController'

export default function Splits() {
  const model = useSplitsPageController()
  const { renderers } = useDesign()
  const View = renderers?.SplitsPage ?? ClassicSplitsPage
  const { selectedSplitId, setSelectedSplitId, createOpen, setCreateOpen } = model
  return (
    <>
      <View {...model} />
      {!model.isLoading && !model.isError && (
        <>
          <SplitDrawer splitId={selectedSplitId} onClose={() => setSelectedSplitId(null)} />
          <CreateSplitDrawer
            open={createOpen}
            onClose={() => setCreateOpen(false)}
            onCreated={id => setSelectedSplitId(id)}
          />
        </>
      )}
    </>
  )
}
