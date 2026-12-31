import { useState } from 'react'
import type { DeletedItem } from '../../api/recentlyDeleted'
import {
ENTITY_TYPE_LABELS,
useRecentlyDeleted,
useRestoreItem
} from '../../api/recentlyDeleted'

const TABS = Object.keys(ENTITY_TYPE_LABELS)

export function useRecentlyDeletedPageController() {
  const [activeTab, setActiveTab] = useState('accounts')
  const { data, isLoading, error } = useRecentlyDeleted()
  const restore = useRestoreItem()
  function restoreItem(item: Parameters<typeof restore.mutate>[0]) {
    restore.mutate(item)
  }

  const allItems = data?.items ?? []
  const byType = TABS.reduce<Record<string, DeletedItem[]>>((acc, t) => {
    acc[t] = allItems.filter((i) => i.entity_type === t)
    return acc
  }, {})

  return {
    byType,
    restoreItem,
    isLoading,
    error,
    TABS,
    entityLabels: ENTITY_TYPE_LABELS,
    activeTab,
    setActiveTab,
  }
}

export type RecentlyDeletedPageModel = ReturnType<typeof useRecentlyDeletedPageController>
