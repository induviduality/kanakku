import { useRenderer } from '../designs/useRenderer'
import { usePiggyBankFormPageController } from '../features/piggy-banks/usePiggyBankFormPageController'
import { ClassicPiggyBankFormPage } from '../designs/classic/pages/ClassicPiggyBankFormPage'

export default function PiggyBankFormPage() {
  const model = usePiggyBankFormPageController()
  const View = useRenderer('PiggyBankFormPage', ClassicPiggyBankFormPage)
  return <View {...model} />
}
