import { useParams } from '@tanstack/react-router'
import { useGetSubscription,useGetSubscriptionHistory } from '../../api/subscriptions'

export function useSubscriptionDetailPageController() {
  const { subId } = useParams({ strict: false }) as { subId: string }
  const { data: sub, isLoading: subLoading } = useGetSubscription(subId)
  const { data: history = [], isLoading: histLoading } = useGetSubscriptionHistory(subId)
  return {
    subLoading,
    sub,
    histLoading,
    history,
  }
}

export type SubscriptionDetailPageModel = ReturnType<typeof useSubscriptionDetailPageController>
