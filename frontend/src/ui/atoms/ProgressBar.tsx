
import { ClassicProgressBar } from '../../designs/classic/components/ClassicProgressBar'
import { useDesign } from '../../designs/context'

export interface ProgressBarProps {
  percent: number
  label: string
  trackClassName: string
  fillClassName: string
}

export function ProgressBar(props: ProgressBarProps) {
  const { renderers } = useDesign()
  const View = renderers?.ProgressBar ?? ClassicProgressBar
  return <View {...props} />
}
