import { ClassicSegmentedControl } from '../../designs/classic/components/ClassicSegmentedControl';
import { useDesign } from '../../designs/context';

export interface SegmentedControlProps<T extends string> {
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
  variant?: 'classic' | 'tabs'
}

export function SegmentedControl<T extends string>(props: SegmentedControlProps<T>) {
  const { renderers } = useDesign()
  const View = renderers?.SegmentedControl ?? ClassicSegmentedControl
  return <View {...props} />
}
