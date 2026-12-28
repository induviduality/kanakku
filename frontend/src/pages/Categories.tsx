import { ClassicCategoriesPage } from '../designs/classic/pages/ClassicCategoriesPage'
import { useDesign } from '../designs/context'
import { useCategoriesPageController } from '../features/categories/useCategoriesPageController'

export default function Categories() {
  const model = useCategoriesPageController()
  const { renderers } = useDesign()
  const View = renderers?.CategoriesPage ?? ClassicCategoriesPage
  return <View {...model} />
}
