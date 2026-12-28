import { ClassicPiggyBankDetailPage } from '../designs/classic/pages/ClassicPiggyBankDetailPage'
import { useDesign } from '../designs/context'
import { usePiggyBankDetailPageController } from '../features/piggy-banks/usePiggyBankDetailPageController'

export default function PiggyBankDetail() {
  const model = usePiggyBankDetailPageController()
  const { renderers } = useDesign()
  const View = renderers?.PiggyBankDetailPage ?? ClassicPiggyBankDetailPage
  return <View {...model} />
}
