import type { DeletedItem } from '../../api/recentlyDeleted'
import { ClassicItemRow } from '../../designs/classic/features/recovery/ClassicDeletedItemRow'
import { useDesign } from '../../designs/context'

export type ItemRowProps = { item: DeletedItem; onRestore: () => void }

export function ItemRow(props: ItemRowProps) {
  const { renderers } = useDesign()
  const View = renderers?.ItemRow ?? ClassicItemRow
  return <View {...props} />
}
