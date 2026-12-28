import type { DetailSectionProps } from '../../../ui/molecules/DetailSection'

export function ClassicDetailSection({ label, children }: DetailSectionProps) {
  return (
    <div>
      <p className="kk-section-label">{label}</p>
      {children}
    </div>
  )
}
