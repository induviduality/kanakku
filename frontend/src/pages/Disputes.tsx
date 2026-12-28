import { DisputeResolveModal, GroupCard } from '../features/disputes/DisputeComparison'
import { ReviewPage } from '../ui/templates/ReviewPage'
import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { usePotentialDuplicates, type PotentialDuplicateGroup } from '../api/disputes'
import { usePeriod } from '../lib/period-context'





// ── Page ──────────────────────────────────────────────────────────────────────

export default function Disputes() {
  const { dashboardParams, label, rangeStart, rangeEnd } = usePeriod()
  const from = dashboardParams.start_date ? rangeStart : undefined
  const to   = dashboardParams.end_date   ? rangeEnd   : undefined

  const { data, isLoading } = usePotentialDuplicates(from, to)
  const qc = useQueryClient()

  const [resolveGroup, setResolveGroup] = useState<PotentialDuplicateGroup | null>(null)
  const [dismissed, setDismissed] = useState<Set<string>>(new Set())

  function groupKey(g: PotentialDuplicateGroup) {
    return `${g.date}_${g.amount}`
  }

  function handleKeptOne() {
    if (resolveGroup) setDismissed((prev) => new Set([...prev, groupKey(resolveGroup)]))
    qc.invalidateQueries({ queryKey: ['potential-duplicates'] })
    setResolveGroup(null)
  }

  const visibleGroups = (data?.groups ?? []).filter((g) => !dismissed.has(groupKey(g)))

  return (
    <ReviewPage
      className="p-6 max-w-3xl mx-auto"
      header={
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-fg">Dispute Resolution</h1>
          <p className="text-sm text-fg-muted mt-1">
            Transactions with the same date and amount within{' '}
            <span className="font-medium text-fg">{label}</span>
          </p>
        </div>
      }
    >

      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-32 animate-pulse bg-surface-2 rounded-xl" />
          ))}
        </div>
      ) : visibleGroups.length === 0 ? (
        <div className="py-20 text-center">
          <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-surface-2 flex items-center justify-center">
            <svg className="w-6 h-6 text-positive-dim" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-sm font-medium text-fg">No potential duplicates found</p>
          <p className="text-xs text-fg-faint mt-1">All transactions in this period appear to be unique.</p>
        </div>
      ) : (
        <>
          <p className="text-sm text-fg-muted mb-4">
            <span className="font-semibold text-warning-dim">{visibleGroups.length}</span>{' '}
            group{visibleGroups.length !== 1 ? 's' : ''} flagged
          </p>
          <div className="space-y-4">
            {visibleGroups.map((group) => (
              <GroupCard
                key={groupKey(group)}
                group={group}
                onResolve={() => setResolveGroup(group)}
              />
            ))}
          </div>
        </>
      )}

      {resolveGroup && (
        <DisputeResolveModal
          group={resolveGroup}
          onClose={() => setResolveGroup(null)}
          onKeptOne={handleKeptOne}
        />
      )}
    </ReviewPage>
  )
}
