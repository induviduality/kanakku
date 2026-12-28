import type { ReactNode } from 'react';
import { ClassicWidgetPanel } from '../../designs/classic/components/ClassicWidgetPanel';
import { useDesign } from '../../designs/context';

export type WidgetPanelProps = { title: ReactNode; action?: ReactNode; children: ReactNode }

export function WidgetPanel(props: WidgetPanelProps) {
  const { renderers } = useDesign()
  const View = renderers?.WidgetPanel ?? ClassicWidgetPanel
  return <View {...props} />
}
