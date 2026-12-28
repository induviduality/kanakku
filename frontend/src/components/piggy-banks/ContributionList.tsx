import { Card } from '../../ui/components/Card'
import type { Contribution } from '../../api/piggy_banks'
import { Trash2 } from 'lucide-react'
import { Button } from '../../ui/atoms/Button'
import { Money } from '../../ui/atoms/Money'

export type ContributionListProps = { contributions: Contribution[]; onRemove: (id: string) => void; variant?: 'page' | 'drawer' }

export function ContributionList({ contributions, onRemove, variant = 'page' }: ContributionListProps) {
  if (variant === 'drawer') {
    return (
      <Card className="contribution-list-scroll-area">
        {contributions.map(c => (
          <div key={c.id} className="contribution-list-heading-row">
            <div className="shrinkable-content">
              <Money className="numeric-text contribution-list-text" prefix="₹" value={parseFloat(c.amount)} />
              <span className="contribution-list-caption">{c.contribution_type}</span>
              <p className="faint-caption-spaced">{c.date}</p>
            </div>
            <Button variant="unstyled" onClick={() => onRemove(c.id)} className="action-icon-delete" title="Remove contribution">
              <Trash2 className="icon-small" />
            </Button>
          </div>
        ))}
      </Card>
    )
  }

  return (
    <ul className="compact-stack">
      {contributions.map(c => (
        <li key={c.id} className="contribution-list-item">
          <div>
            <span className="emphasis-text">{c.amount}</span>
            <span className="contribution-list-caption-muted-small">{c.contribution_type}</span>
            <span className="contribution-date">{c.date}</span>
          </div>
          <Button variant="unstyled" onClick={() => onRemove(c.id)} className="action-icon-delete" title="Remove">
            <Trash2 className="icon-standard" />
          </Button>
        </li>
      ))}
    </ul>
  )
}
