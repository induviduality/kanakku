import { ClassicPagination } from '../../../designs/classic/components/ClassicPagination'
import { useDesign } from '../../../designs/context'

export interface PaginationProps {
  page: number
  totalPages: number
  hasPrevious: boolean
  hasNext: boolean
  onPrevious: () => void
  onNext: () => void
}

export function Pagination(props: PaginationProps) {
  const { renderers } = useDesign()
  const View = renderers?.Pagination ?? ClassicPagination
  return <View {...props} />
}
