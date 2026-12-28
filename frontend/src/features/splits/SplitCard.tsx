import type { Split } from '../../api/splits'
import { ClassicSplitCard } from '../../designs/classic/features/splits/ClassicSplitCard'
import { useDesign } from '../../designs/context'

export type SplitCardProps = { split: Split; onSelect: (id: string) => void; onDelete: (id: string) => void }

export function SplitCard(props: SplitCardProps) {
  const { renderers } = useDesign()
  const View = renderers?.SplitCard ?? ClassicSplitCard
  return <View {...props} />
}
