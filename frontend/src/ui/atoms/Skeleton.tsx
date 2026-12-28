
import { ClassicSkeleton } from '../../designs/classic/components/ClassicSkeleton'
import { useDesign } from '../../designs/context'

export type SkeletonProps = { className?: string }

export function Skeleton(props: SkeletonProps) {
  const { renderers } = useDesign()
  const View = renderers?.Skeleton ?? ClassicSkeleton
  return <View {...props} />
}
