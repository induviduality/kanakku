import type { PiggyBank } from '../../api/piggy_banks'
import { Link } from '@tanstack/react-router'
import { Pencil, Trash2 } from 'lucide-react'
import { Button } from '../../ui/atoms/Button'
import { ProgressRing } from '../../ui/atoms/ProgressRing'


export function PiggyBankCard({ pig, onOpen, onDelete }: { pig: PiggyBank; onOpen: () => void; onDelete: () => void }) {
  return (
    <li
      className="piggy-banks-item"
      onClick={onOpen}
    >
      <div className="piggy-banks-row">
        <ProgressRing pct={pig.progress_pct} />
        <div className="row-content">
          <p className="piggy-banks-text">{pig.name}</p>
          {pig.is_completed && (
            <span className="piggy-banks-caption">
              Completed!
            </span>
          )}
          <p className="piggy-banks-text-layout">
            {pig.currency} {pig.current_amount} / {pig.target_amount}
          </p>
          {pig.date_started && (
            <p className="secondary-caption">Started: {pig.date_started}</p>
          )}
          {pig.target_date && (
            <p className="secondary-caption">Target: {pig.target_date}</p>
          )}
        </div>
      </div>
      <div className="piggy-banks-row-end-compact" onClick={e => e.stopPropagation()}>
        <Link
          to="/piggy-banks/$piggyId/edit" params={{ piggyId: pig.id }}
          className="action-icon-edit"
          title="Edit"
        >
          <Pencil className="icon-standard" />
        </Link>
        <Button variant="unstyled"
          onClick={onDelete}
          className="action-icon-delete"
          title="Delete"
        >
          <Trash2 className="icon-standard" />
        </Button>
      </div>
    </li>
  )
}
