import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '../../atoms/Button'

interface PaginationProps {
  page: number
  totalPages: number
  hasPrevious: boolean
  hasNext: boolean
  onPrevious: () => void
  onNext: () => void
}

export function Pagination({ page, totalPages, hasPrevious, hasNext, onPrevious, onNext }: PaginationProps) {
  const buttonClass = 'flex items-center gap-1 rounded-md border border-gray-300 px-3 py-1.5 text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed'

  return (
    <div className="mt-4 flex items-center justify-center gap-2 text-sm flex-wrap">
      <Button variant="unstyled" onClick={onPrevious} disabled={!hasPrevious} className={buttonClass}>
        <ChevronLeft className="w-4 h-4" /> Prev
      </Button>
      <span className="text-gray-500 px-1">Page {page} of {totalPages}</span>
      <Button variant="unstyled" onClick={onNext} disabled={!hasNext} className={buttonClass}>
        Next <ChevronRight className="w-4 h-4" />
      </Button>
    </div>
  )
}
