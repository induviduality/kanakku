import type { Category } from '../../api/categories'
import { ClassicCategoryFields } from '../../designs/classic/features/categories/ClassicCategoryFields'
import { useDesign } from '../../designs/context'

export type CategoryFieldsProps = {
  name: string; setName: (v: string) => void
  icon: string; setIcon: (v: string) => void
  color: string; setColor: (v: string) => void
  applicability: Category['applicability']; setApplicability: (v: Category['applicability']) => void
}

export function CategoryFields(props: CategoryFieldsProps) {
  const { renderers } = useDesign()
  const View = renderers?.CategoryFields ?? ClassicCategoryFields
  return <View {...props} />
}
