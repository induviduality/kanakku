import type { ReactNode } from 'react'
import type { PiggyBankFormModel } from './usePiggyBankFormController'
import { ClassicPiggyBankForm } from '../../designs/classic/features/piggy-banks/ClassicPiggyBankForm'
import { useDesign } from '../../designs/context'
import { usePiggyBankFormController } from './usePiggyBankFormController'

export function PiggyBankForm(props: Parameters<typeof usePiggyBankFormController>[0]) {
  const model = usePiggyBankFormController(props)
  return <PiggyBankFormView model={model} />
}

export function PiggyBankFormView({ model, cancel = model.cancel }: { model: PiggyBankFormModel; cancel?: ReactNode }) {
  const { renderers } = useDesign()
  const View = renderers?.PiggyBankForm ?? ClassicPiggyBankForm
  return <View {...model} cancel={cancel} />
}
