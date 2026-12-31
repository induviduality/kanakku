import { usePaymentMethods } from '../../api/accounts'

export function usePaymentMethodsListController({ accountId }: { accountId: string }) {
  const { data: methods = [], isLoading } = usePaymentMethods(accountId)
  return { methods, isLoading }
}

export type PaymentMethodsListModel = ReturnType<typeof usePaymentMethodsListController>
