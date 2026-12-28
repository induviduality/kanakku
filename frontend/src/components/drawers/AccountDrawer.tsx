import { ClassicAccountDrawer } from '../../designs/classic/features/accounts/ClassicAccountDrawer'
import { useDesign } from '../../designs/context'
import { useAccountDrawerController } from '../../features/accounts/useAccountDrawerController'

export function AccountDrawer(props: Parameters<typeof useAccountDrawerController>[0]) {
  const model = useAccountDrawerController(props)
  const { renderers } = useDesign()
  const View = renderers?.AccountDrawer ?? ClassicAccountDrawer
  return <View {...model} />
}
