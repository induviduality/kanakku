import { ClassicSettlementItem } from '../../designs/classic/features/splits/ClassicSettlementItem'
import { useDesign } from '../../designs/context'
import { useSettlementItemController } from './useSettlementItemController'

export function SettlementItem(props: Parameters<typeof useSettlementItemController>[0]) {
  const model = useSettlementItemController(props)
  const { renderers } = useDesign()
  const View = renderers?.SettlementItem ?? ClassicSettlementItem
  return <View {...model} />
}
