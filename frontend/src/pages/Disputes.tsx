import { useDisputesPageController } from '../features/disputes/useDisputesPageController'
import { DisputeResolveModal, GroupCard } from '../components/disputes/DisputeComparison'
import type { DisputesPageModel } from '../features/disputes/useDisputesPageController'
import { ReviewPage } from '../ui/templates/ReviewPage'

export default function Disputes() {
  const model = useDisputesPageController()

  return <DisputesPageContent {...model} />
}

function DisputesPageContent({
  label,
  isLoading,
  visibleGroups,
  groupKey,
  setResolveGroup,
  resolveGroup,
  handleKeptOne,
}: DisputesPageModel) {

  return (
    <ReviewPage
      className="collection-page-standard"
      header={
        <div className="disputes-content">
          <h1 className="disputes-dispute-resolution">Dispute Resolution</h1>
          <p className="disputes-text">
            Transactions with the same date and amount within{' '}
            <span className="content-title">{label}</span>
          </p>
        </div>
      }
    >

      {isLoading ? (
        <div className="content-stack">
          {[0, 1, 2].map((i) => (
            <div key={i} className="disputes-loading" />
          ))}
        </div>
      ) : visibleGroups.length === 0 ? (
        <div className="disputes-text-center">
          <div className="disputes-row">
            <svg className="disputes-icon" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="disputes-text-layout">No potential duplicates found</p>
          <p className="disputes-caption">All transactions in this period appear to be unique.</p>
        </div>
      ) : (
        <>
          <p className="disputes-summary">
            <span className="disputes-text-strong">{visibleGroups.length}</span>{' '}
            group{visibleGroups.length !== 1 ? 's' : ''} flagged
          </p>
          <div className="form-stack">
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
