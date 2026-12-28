import { ClassicPiggyBankDrawer } from '../../designs/classic/features/piggy-banks/ClassicPiggyBankDrawer'
import { useDesign } from '../../designs/context'
import { usePiggyBankDrawerController } from '../../features/piggy-banks/usePiggyBankDrawerController'

export function PiggyBankDrawer(props: Parameters<typeof usePiggyBankDrawerController>[0]) {
  const model = usePiggyBankDrawerController(props)
  const { renderers } = useDesign()
  const View = renderers?.PiggyBankDrawer ?? ClassicPiggyBankDrawer
  return <View {...model} />
}
