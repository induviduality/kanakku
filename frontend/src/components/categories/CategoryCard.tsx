import type { Category } from '../../api/categories'
import { Card } from '../../ui/components/Card'
import { Button } from '../../ui/atoms/Button'


export function CategoryCard({ c, onEdit, onDelete, applicabilityLabel }: { c: Category; onEdit: () => void; onDelete: () => void; applicabilityLabel?: string }) {
  return (
    <Card className="categories-row" variant="interactive">
      {c.color ? (
        <span
          className="categories-row-rounded-centered-fixed"
          style={{ backgroundColor: c.color + '33', color: c.color }}
        >
          {c.icon ?? '●'}
        </span>
      ) : (
        <span className="category-icon">
          {c.icon ?? '●'}
        </span>
      )}
      <div className="categories-row-layout">
        <p className="row-title">{c.name}</p>
        {c.applicability && (
          <p className="faint-caption">{applicabilityLabel}</p>
        )}
      </div>
      <div className="categories-row-fixed-compact">
        <Button variant="unstyled"
          onClick={onEdit}
          className="action-icon-edit"
          title="Edit"
        >
          <svg className="icon-standard" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
          </svg>
        </Button>
        <Button variant="unstyled"
          onClick={onDelete}
          className="action-icon-delete"
          title="Delete"
        >
          <svg className="icon-standard" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </Button>
      </div>
    </Card>
  )
}
