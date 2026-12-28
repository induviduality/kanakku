import type { ReactNode } from 'react';
import { ClassicKeyValueRow } from '../../designs/classic/components/ClassicKeyValueRow';
import { useDesign } from '../../designs/context';

export type KeyValueRowProps = { label: string; value: ReactNode }

export function KeyValueRow(props: KeyValueRowProps) {
  const { renderers } = useDesign()
  const View = renderers?.KeyValueRow ?? ClassicKeyValueRow
  return <View {...props} />
}
