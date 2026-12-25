import { Trash2 } from 'lucide-react'
import type { Contribution } from '../../api/piggy_banks'
import { Button } from '../../ui/atoms/Button'
import { Money } from '../../ui/atoms/Money'

export function ContributionList({ contributions, onRemove, variant = 'page' }: { contributions: Contribution[]; onRemove: (id: string) => void; variant?: 'page' | 'drawer' }) {
  if (variant === 'drawer') {
    return (
      <div className="kk-panel divide-y divide-border p-0 overflow-hidden">
        {contributions.map(c => (
          <div key={c.id} className="flex items-center justify-between px-4 py-3">
            <div className="min-w-0">
              <Money className="text-sm font-medium text-fg kk-mono" prefix="₹" value={parseFloat(c.amount)} />
              <span className="ml-2 text-xs text-fg-muted capitalize">{c.contribution_type}</span>
              <p className="text-xs text-fg-faint mt-0.5">{c.date}</p>
            </div>
            <Button variant="unstyled" onClick={() => onRemove(c.id)} className="p-1.5 rounded text-fg-muted hover:text-negative-dim hover:bg-negative/10 transition-colors" title="Remove contribution">
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        ))}
      </div>
    )
  }

  return (
    <ul className="space-y-2">
      {contributions.map(c => (
        <li key={c.id} className="rounded border border-gray-200 bg-white p-3 text-sm flex items-center justify-between">
          <div>
            <span className="font-medium">{c.amount}</span>
            <span className="ml-2 text-xs text-gray-500 capitalize">{c.contribution_type}</span>
            <span className="ml-2 text-xs text-gray-400">{c.date}</span>
          </div>
          <Button variant="unstyled" onClick={() => onRemove(c.id)} className="p-1.5 rounded text-fg-muted hover:text-negative-dim hover:bg-negative/10 transition-colors" title="Remove">
            <Trash2 className="w-4 h-4" />
          </Button>
        </li>
      ))}
    </ul>
  )
}
