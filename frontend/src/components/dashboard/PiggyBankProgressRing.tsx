import type { PiggyBankSummaryItem } from '../../api/dashboard'
import { ClassicPiggyBankProgressRing } from '../../designs/classic/features/dashboard/ClassicPiggyBankProgressRing'
import { useDesign } from '../../designs/context'

export type PiggyBankProgressRingProps = { piggyBank: PiggyBankSummaryItem }

export default function PiggyBankProgressRing(props: PiggyBankProgressRingProps) {
  const { renderers } = useDesign()
  const View = renderers?.PiggyBankProgressRing ?? ClassicPiggyBankProgressRing
  return <View {...props} />
}
