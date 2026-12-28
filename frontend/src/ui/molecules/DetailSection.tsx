import type { ReactNode } from 'react';
import { ClassicDetailSection } from '../../designs/classic/components/ClassicDetailSection';
import { useDesign } from '../../designs/context';

export type DetailSectionProps = { label: string; children: ReactNode }

export function DetailSection(props: DetailSectionProps) {
  const { renderers } = useDesign()
  const View = renderers?.DetailSection ?? ClassicDetailSection
  return <View {...props} />
}
