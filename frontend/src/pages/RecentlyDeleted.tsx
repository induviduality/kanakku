import { useRenderer } from '../designs/useRenderer'
import { useRecentlyDeletedPageController } from '../features/recovery/useRecentlyDeletedPageController'
import { ClassicRecentlyDeletedPage } from '../designs/classic/pages/ClassicRecentlyDeletedPage'

export default function RecentlyDeleted() {
  const model = useRecentlyDeletedPageController()
  const View = useRenderer('RecentlyDeletedPage', ClassicRecentlyDeletedPage)
  return <View {...model} />
}
