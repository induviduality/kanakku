import { useRecentlyDeletedPageController } from '../features/recovery/useRecentlyDeletedPageController'
import * as Tabs from '@radix-ui/react-tabs'
import { ItemRow } from '../components/recovery/DeletedItemRow'
import type { RecentlyDeletedPageModel } from '../features/recovery/useRecentlyDeletedPageController'
import { CollectionPage } from '../ui/templates/CollectionPage'

export default function RecentlyDeleted() {
  const model = useRecentlyDeletedPageController()

  return <RecentlyDeletedPageContent {...model} />
}

function RecentlyDeletedPageContent({
  byType,
  restoreItem,
  isLoading,
  error,
  TABS,
  entityLabels,
  activeTab,
  setActiveTab,
}: RecentlyDeletedPageModel) {

  if (isLoading) {
    return (
      <div className="recently-deleted-content">
        <div className="recently-deleted-stack">
          {[0, 1, 2].map((i) => (
            <div key={i} className="recently-deleted-content-surface" />
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return <div className="recently-deleted-text">Failed to load recently deleted items.</div>
  }

  return (
    <CollectionPage
      as="div"
      className="recently-deleted-content-spaced"
      header={
        <>
          <h1 className="recently-deleted-recently-deleted">Recently Deleted</h1>
          <p className="recently-deleted-text-muted">
            Items deleted within the last 30 days. After 30 days they are permanently removed.
          </p>
        </>
      }
    >

      <Tabs.Root value={activeTab} onValueChange={setActiveTab}>
        <Tabs.List className="recently-deleted-row">
          {TABS.map((tab) => {
            const count = byType[tab]?.length ?? 0
            return (
              <Tabs.Trigger
                key={tab}
                value={tab}
                className="recently-deleted-panel"
              >
                {entityLabels[tab]}
                {count > 0 && (
                  <span className="recently-deleted-caption">
                    {count}
                  </span>
                )}
              </Tabs.Trigger>
            )
          })}
        </Tabs.List>

        {TABS.map((tab) => (
          <Tabs.Content key={tab} value={tab}>
            {byType[tab]?.length === 0 ? (
              <p className="recently-deleted-text-muted-center">
                No deleted {entityLabels[tab].toLowerCase()} in the last 30 days.
              </p>
            ) : (
              <div className="recently-deleted-table-panel">
                {byType[tab]?.map((item) => (
                  <ItemRow
                    key={item.id}
                    item={item}
                    onRestore={() => restoreItem({ entityType: item.entity_type, id: item.id })}
                  />
                ))}
              </div>
            )}
          </Tabs.Content>
        ))}
      </Tabs.Root>
    </CollectionPage>
  )
}
