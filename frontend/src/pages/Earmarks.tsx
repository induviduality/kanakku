import { EarmarkDrawer } from '../components/earmarks/EarmarkDrawer'
import { ClassicEarmarksPage } from '../designs/classic/pages/ClassicEarmarksPage'
import { useDesign } from '../designs/context'
import { useEarmarksPageController } from '../features/earmarks/useEarmarksPageController'

export default function Earmarks() {
  const model = useEarmarksPageController()
  const { renderers } = useDesign()
  const View = renderers?.EarmarksPage ?? ClassicEarmarksPage
  const { drawerOpen, selectedEarmarkId, setDrawerOpen } = model
  return (
    <>
      <View {...model} />
      {!model.isLoading && (
        <EarmarkDrawer
          open={drawerOpen}
          earmarkId={selectedEarmarkId}
          onClose={() => setDrawerOpen(false)}
        />
      )}
    </>
  )
}
