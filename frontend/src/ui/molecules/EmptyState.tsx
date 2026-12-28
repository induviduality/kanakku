
import { ClassicEmptyState } from '../../designs/classic/components/ClassicEmptyState'
import { useDesign } from '../../designs/context'

export interface EmptyStateProps {
  title: string
  description?: string
  action?: React.ReactNode
}

export function EmptyState(props: EmptyStateProps) {
  const { renderers } = useDesign()
  const View = renderers?.EmptyState ?? ClassicEmptyState
  return <View {...props} />
}
