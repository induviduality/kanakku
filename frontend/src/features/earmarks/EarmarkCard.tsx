import type { Earmark } from '../../api/earmarks'
import { ClassicEarmarkCard } from '../../designs/classic/features/earmarks/ClassicEarmarkCard'
import { useDesign } from '../../designs/context'

interface Props {
  earmark: Earmark
  onToggle: (id: string) => void
  onEdit: (id: string) => void
  onDelete: (earmark: Earmark) => void
}

export type EarmarkCardProps = Props

export function EarmarkCard(props: EarmarkCardProps) {
  const { renderers } = useDesign()
  const View = renderers?.EarmarkCard ?? ClassicEarmarkCard
  return <View {...props} />
}
