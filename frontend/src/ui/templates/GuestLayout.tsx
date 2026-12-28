import type { ReactNode } from 'react';
import { ClassicGuestLayout } from '../../designs/classic/components/ClassicGuestLayout';
import { useDesign } from '../../designs/context';

export type GuestLayoutProps = { children: ReactNode; card?: boolean }

export function GuestLayout(props: GuestLayoutProps) {
  const { renderers } = useDesign()
  const View = renderers?.GuestLayout ?? ClassicGuestLayout
  return <View {...props} />
}
