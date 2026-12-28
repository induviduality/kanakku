import { ClassicRecentlyDeletedPage } from '../designs/classic/pages/ClassicRecentlyDeletedPage'
import { useDesign } from '../designs/context'
import { useRecentlyDeletedPageController } from '../features/recovery/useRecentlyDeletedPageController'

export default function RecentlyDeleted() {
  const model = useRecentlyDeletedPageController()
  const { renderers } = useDesign()
  const View = renderers?.RecentlyDeletedPage ?? ClassicRecentlyDeletedPage
  return <View {...model} />
}
