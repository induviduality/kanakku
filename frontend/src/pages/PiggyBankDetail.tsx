import { useRenderer } from '../designs/useRenderer'
import { usePiggyBankDetailPageController } from '../features/piggy-banks/usePiggyBankDetailPageController'
import { ClassicPiggyBankDetailPage } from '../designs/classic/pages/ClassicPiggyBankDetailPage'

export default function PiggyBankDetail() {
  const model = usePiggyBankDetailPageController()
  const View = useRenderer('PiggyBankDetailPage', ClassicPiggyBankDetailPage)
  return <View {...model} />
}
