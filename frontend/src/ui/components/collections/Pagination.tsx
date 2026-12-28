import { ChevronLeft,ChevronRight } from 'lucide-react'
import { Button } from '../../atoms/Button'

export interface PaginationProps {
  page: number
  totalPages: number
  hasPrevious: boolean
  hasNext: boolean
  onPrevious: () => void
  onNext: () => void
}

export function Pagination({ page, totalPages, hasPrevious, hasNext, onPrevious, onNext }: PaginationProps) {

  return (
    <div className="pagination">
      <Button variant="unstyled" onClick={onPrevious} disabled={!hasPrevious} className="pagination-button">
        <ChevronLeft className="pagination-icon" /> Prev
      </Button>
      <span className="pagination-label">Page {page} of {totalPages}</span>
      <Button variant="unstyled" onClick={onNext} disabled={!hasNext} className="pagination-button">
        Next <ChevronRight className="pagination-icon" />
      </Button>
    </div>
  )
}
