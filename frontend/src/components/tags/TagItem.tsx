import type { Tag } from '../../api/tags'
import { Card } from '../../ui/components/Card'
import { IconButton } from '../../ui/atoms/IconButton'


export function TagItem({ t, onEdit, onDelete }: { t: Tag; onEdit: () => void; onDelete: () => void }) {
  return (
    <Card className="tags-row-centered" variant="interactive">
      {t.color && (
        <span className="tags-content" style={{ backgroundColor: t.color }} />
      )}
      <span className="tags-text-layout">{t.name}</span>
      <div className="tag-row-actions">
        <IconButton
          onClick={onEdit}
          size="compact"
          title="Edit"
        >
          <svg className="icon-small" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
          </svg>
        </IconButton>
        <IconButton
          onClick={onDelete}
          size="compact"
          tone="destructive"
          title="Delete"
        >
          <svg className="icon-small" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </IconButton>
      </div>
    </Card>
  )
}
