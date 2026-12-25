import { PiggyBank, Landmark, Pencil, Trash2, Power } from 'lucide-react'
import type { Earmark } from '../../api/earmarks'
import { Button } from '../../ui/atoms/Button'

interface Props {
  earmark: Earmark
  onToggle: (id: string) => void
  onEdit: (id: string) => void
  onDelete: (earmark: Earmark) => void
}

export function EarmarkCard({ earmark: e, onToggle, onEdit, onDelete }: Props) {
  return e.is_active ? (
    <div
      className="kk-card relative hover:border-accent/40 transition-colors flex flex-col justify-between"
    >
      <div>
        {/* Top row: Icon/Color, Name, Actions */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-base shadow-sm"
              style={{ backgroundColor: e.color ? `${e.color}20` : 'var(--kk-surface-2)' }}
            >
              {e.icon || '🏷️'}
            </span>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-fg truncate">{e.name}</h3>
              <p className="text-lg font-bold text-fg kk-mono mt-0.5">
                ₹{parseFloat(e.amount).toLocaleString('en-IN')}
              </p>
            </div>
          </div>
    
          <div className="flex items-center gap-1 shrink-0">
            <Button variant="unstyled"
              onClick={() => onToggle(e.id)}
              className="p-1.5 rounded text-fg-muted hover:text-fg hover:bg-surface-2 transition-colors"
              title="Pause earmark"
            >
              <Power className="w-4 h-4 text-positive" />
            </Button>
            <Button variant="unstyled"
              onClick={() => onEdit(e.id)}
              className="p-1.5 rounded text-fg-muted hover:text-fg hover:bg-surface-2 transition-colors"
              title="Edit earmark"
            >
              <Pencil className="w-4 h-4" />
            </Button>
            <Button variant="unstyled"
              onClick={() => onDelete(e)}
              className="p-1.5 rounded text-fg-muted hover:text-negative-dim hover:bg-negative/10 transition-colors"
              title="Delete earmark"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
    
        {/* Notes if any */}
        {e.notes && (
          <p className="text-xs text-fg-muted mt-3 line-clamp-2">{e.notes}</p>
        )}
      </div>
    
      {/* Footer Tags */}
      <div className="flex flex-wrap items-center gap-2 mt-4 pt-3 border-t border-border text-[11px]">
        {e.account_name ? (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-surface-2 text-fg-dim">
            <Landmark className="w-3 h-3 text-fg-faint" />
            {e.account_name}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-surface-2 text-fg-faint">
            General Cash Pool
          </span>
        )}
    
        {e.piggy_bank_name && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-positive/10 text-positive-dim font-medium">
            <PiggyBank className="w-3 h-3 text-positive" />
            Goal: {e.piggy_bank_name}
          </span>
        )}
      </div>
    </div>
  ) : (
    <div
      className="kk-card bg-surface/50 border-dashed relative flex flex-col justify-between"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-lg bg-surface-2 flex items-center justify-center shrink-0 text-base grayscale">
              {e.icon || '🏷️'}
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-medium text-fg line-through truncate">{e.name}</h3>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-surface-2 text-fg-faint">
                  Paused
                </span>
              </div>
              <p className="text-base font-semibold text-fg-muted kk-mono mt-0.5">
                ₹{parseFloat(e.amount).toLocaleString('en-IN')}
              </p>
            </div>
          </div>
    
          <div className="flex items-center gap-1 shrink-0">
            <Button variant="unstyled"
              onClick={() => onToggle(e.id)}
              className="p-1.5 rounded text-fg-muted hover:text-positive hover:bg-surface-2 transition-colors"
              title="Activate earmark"
            >
              <Power className="w-4 h-4 text-fg-faint hover:text-positive" />
            </Button>
            <Button variant="unstyled"
              onClick={() => onEdit(e.id)}
              className="p-1.5 rounded text-fg-muted hover:text-fg hover:bg-surface-2 transition-colors"
              title="Edit earmark"
            >
              <Pencil className="w-4 h-4" />
            </Button>
            <Button variant="unstyled"
              onClick={() => onDelete(e)}
              className="p-1.5 rounded text-fg-muted hover:text-negative-dim hover:bg-negative/10 transition-colors"
              title="Delete earmark"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
