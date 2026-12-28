import { ClassicTagsPage } from '../designs/classic/pages/ClassicTagsPage'
import { useDesign } from '../designs/context'
import { useTagsPageController } from '../features/tags/useTagsPageController'

export default function Tags() {
  const model = useTagsPageController()
  const { renderers } = useDesign()
  const View = renderers?.TagsPage ?? ClassicTagsPage
  return <View {...model} />
}
