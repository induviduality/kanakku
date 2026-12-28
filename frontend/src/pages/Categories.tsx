import { useRenderer } from '../designs/useRenderer'
import { useCategoriesPageController } from '../features/categories/useCategoriesPageController'
import { ClassicCategoriesPage } from '../designs/classic/pages/ClassicCategoriesPage'

export default function Categories() {
  const model = useCategoriesPageController()
  const View = useRenderer('CategoriesPage', ClassicCategoriesPage)
  return <View {...model} />
}
