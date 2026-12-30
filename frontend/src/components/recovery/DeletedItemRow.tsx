import type { DeletedItem } from '../../api/recentlyDeleted'
import { Button } from '../../ui/atoms/Button'

export type ItemRowProps = { item: DeletedItem; onRestore: () => void }

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function ItemRow({ item, onRestore }: ItemRowProps) {
  return (
    <div className="item-row-heading-row">
      <div className="item-row-content">
        <p className="item-row-text">{item.label}</p>
        <p className="item-row-caption">Deleted {formatDate(item.deleted_at)}</p>
      </div>
      <Button variant="unstyled"
        type="button"
        onClick={onRestore}
        className="item-row-restore"
      >
        Restore
      </Button>
    </div>
  )
}
