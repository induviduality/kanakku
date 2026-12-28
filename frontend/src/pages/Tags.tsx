import { useRenderer } from '../designs/useRenderer'
import { useTagsPageController } from '../features/tags/useTagsPageController'
import { ClassicTagsPage } from '../designs/classic/pages/ClassicTagsPage'

export default function Tags() {
  const model = useTagsPageController()
  const View = useRenderer('TagsPage', ClassicTagsPage)
  return <View {...model} />
}
