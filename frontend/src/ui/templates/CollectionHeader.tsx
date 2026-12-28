import type { ReactNode } from 'react'
import { ClassicCollectionHeader } from '../../designs/classic/components/ClassicCollectionHeader'
import { useDesign } from '../../designs/context'

export interface CollectionHeaderProps {
  title: ReactNode
  actions?: ReactNode
  variant?: 'standard' | 'compact' | 'budget' | 'wrap'
}

export function CollectionHeader(props: CollectionHeaderProps) {
  const { renderers } = useDesign()
  const View = renderers?.CollectionHeader ?? ClassicCollectionHeader
  return <View {...props} />
}
