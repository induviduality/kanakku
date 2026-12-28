import { Card } from '../../ui/components/Card'
import type { Earmark } from '../../api/earmarks'
import { Landmark, Pencil, PiggyBank, Power, Trash2 } from 'lucide-react'
import { Button } from '../../ui/atoms/Button'

interface Props {
  earmark: Earmark
  onToggle: (id: string) => void
  onEdit: (id: string) => void
  onDelete: (earmark: Earmark) => void
}

export type EarmarkCardProps = Props

export function EarmarkCard({ earmark: e, onToggle, onEdit, onDelete }: EarmarkCardProps) {
  return e.is_active ? (
    <Card
      className="earmark-card-heading-row" variant="interactive"
    >
      <div>
        {/* Top row: Icon/Color, Name, Actions */}
        <div className="earmark-card-heading-row-layout">
          <div className="earmark-card-row">
            <span
              className="earmark-card-row-centered-fixed"
              style={{ backgroundColor: e.color ? `${e.color}20` : 'var(--kk-surface-2)' }}
            >
              {e.icon || '🏷️'}
            </span>
            <div className="shrinkable-content">
              <h3 className="earmark-card-heading">{e.name}</h3>
              <p className="numeric-text earmark-card-title">
                ₹{parseFloat(e.amount).toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          <div className="earmark-card-row-centered-fixed-compact">
            <Button variant="unstyled"
              onClick={() => onToggle(e.id)}
              className="action-icon-edit"
              title="Pause earmark"
            >
              <Power className="earmark-card-text" />
            </Button>
            <Button variant="unstyled"
              onClick={() => onEdit(e.id)}
              className="action-icon-edit"
              title="Edit earmark"
            >
              <Pencil className="icon-standard" />
            </Button>
            <Button variant="unstyled"
              onClick={() => onDelete(e)}
              className="action-icon-delete"
              title="Delete earmark"
            >
              <Trash2 className="icon-standard" />
            </Button>
          </div>
        </div>

        {/* Notes if any */}
        {e.notes && (
          <p className="earmark-card-caption">{e.notes}</p>
        )}
      </div>

      {/* Footer Tags */}
      <div className="earmark-card-row-bordered-centered">
        {e.account_name ? (
          <span className="earmark-card-row-surface-centered-compact">
            <Landmark className="small-muted-icon" />
            {e.account_name}
          </span>
        ) : (
          <span className="earmark-card-row-muted-surface-centered-compact">
            General Cash Pool
          </span>
        )}

        {e.piggy_bank_name && (
          <span className="earmark-card-row-positive-centered-compact">
            <PiggyBank className="earmark-card-text-positive" />
            Goal: {e.piggy_bank_name}
          </span>
        )}
      </div>
    </Card>
  ) : (
    <Card
      className="earmark-card-layout" variant="interactive"
    >
      <div>
        <div className="earmark-card-heading-row-layout">
          <div className="earmark-card-row">
            <span className="earmark-card-row-surface-centered-fixed">
              {e.icon || '🏷️'}
            </span>
            <div className="shrinkable-content">
              <div className="inline-content">
                <h3 className="earmark-card-heading-truncated">{e.name}</h3>
                <span className="earmark-card-caption-muted-surface">
                  Paused
                </span>
              </div>
              <p className="numeric-text earmark-card-title-strong">
                ₹{parseFloat(e.amount).toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          <div className="earmark-card-row-centered-fixed-compact">
            <Button variant="unstyled"
              onClick={() => onToggle(e.id)}
              className="earmark-card-activate-earmark"
              title="Activate earmark"
            >
              <Power className="earmark-card-text-muted-positive-interactive" />
            </Button>
            <Button variant="unstyled"
              onClick={() => onEdit(e.id)}
              className="action-icon-edit"
              title="Edit earmark"
            >
              <Pencil className="icon-standard" />
            </Button>
            <Button variant="unstyled"
              onClick={() => onDelete(e)}
              className="action-icon-delete"
              title="Delete earmark"
            >
              <Trash2 className="icon-standard" />
            </Button>
          </div>
        </div>
      </div>
    </Card>
  )
}
