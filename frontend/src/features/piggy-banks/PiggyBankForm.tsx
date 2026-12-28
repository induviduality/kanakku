import { useRenderer } from '../../designs/useRenderer'
import { usePiggyBankFormController } from './usePiggyBankFormController'
import { ClassicPiggyBankForm } from '../../designs/classic/features/piggy-banks/ClassicPiggyBankForm'

export function PiggyBankForm(props: Parameters<typeof usePiggyBankFormController>[0]) {
  const model = usePiggyBankFormController(props)
  const View = useRenderer('PiggyBankForm', ClassicPiggyBankForm)
  return <View {...model} />
}
