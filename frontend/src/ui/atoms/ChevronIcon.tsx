import type { ComponentPropsWithoutRef } from 'react'

export function ChevronIcon({ direction, ...props }: ComponentPropsWithoutRef<'svg'> & { direction: 'left' | 'right' }) {
  return (
    <svg className="chevron-icon" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d={direction === 'left' ? 'M15 19l-7-7 7-7' : 'M9 5l7 7-7 7'} />
    </svg>
  )
}
