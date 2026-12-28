
import type { SkeletonProps } from '../../../ui/atoms/Skeleton'

export function ClassicSkeleton({ className = '' }: SkeletonProps) {
  return <div className={`animate-pulse bg-surface-2 rounded-lg ${className}`} />
}
