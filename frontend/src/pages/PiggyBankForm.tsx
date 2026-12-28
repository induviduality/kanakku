import { ClassicPiggyBankFormPage } from '../designs/classic/pages/ClassicPiggyBankFormPage'
import { useDesign } from '../designs/context'
import { usePiggyBankFormPageController } from '../features/piggy-banks/usePiggyBankFormPageController'

export default function PiggyBankFormPage() {
  const model = usePiggyBankFormPageController()
  const { renderers } = useDesign()
  const View = renderers?.PiggyBankFormPage ?? ClassicPiggyBankFormPage
  return <View {...model} />
}
