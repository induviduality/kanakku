import { Button } from '../../../../ui/atoms/Button'

import type { ItemRowProps } from '../../../../features/recovery/DeletedItemRow'

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function ClassicItemRow({ item, onRestore }: ItemRowProps) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
      <div className="min-w-0">
        <p className="font-medium text-sm text-gray-900 truncate">{item.label}</p>
        <p className="text-xs text-gray-500 mt-0.5">Deleted {formatDate(item.deleted_at)}</p>
      </div>
      <Button variant="unstyled"
        type="button"
        onClick={onRestore}
        className="ml-3 shrink-0 text-xs font-medium text-violet-700 hover:text-violet-900 min-h-[44px] min-w-[44px] px-3"
      >
        Restore
      </Button>
    </div>
  )
}
