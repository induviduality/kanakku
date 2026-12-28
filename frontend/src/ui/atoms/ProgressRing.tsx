import { ClassicProgressRing } from '../../designs/classic/components/ClassicProgressRing'
import { useDesign } from '../../designs/context'

export type RingVariant = 'goal' | 'goal-drawer' | 'dashboard-goal' | 'budget'

export type ProgressRingProps = {
  pct: number
  variant?: RingVariant
  completed?: boolean
}

export function ProgressRing(props: ProgressRingProps) {
  const { renderers } = useDesign()
  const View = renderers?.ProgressRing ?? ClassicProgressRing
  return <View {...props} />
}
