import { usePatchAccount,type Account } from '../../api/accounts'
import { useGetEarmarks } from '../../api/earmarks'
import { formatAccountBalance,isLiability } from '../../lib/balance'
import { useToast } from '../../lib/toast'

const TYPE_LABEL: Record<Account['type'], string> = {
  bank:        'Bank',
  cash:        'Cash',
  credit_card: 'Credit card',
  loan:        'Loan',
}

interface Props {
  account: Account | null
  onClose: () => void
}

export function useAccountDrawerController({ account, onClose }: Props) {
  const patch    = usePatchAccount()
  const { toast } = useToast()
  const { data: earmarks = [] } = useGetEarmarks()
  const balance  = account ? parseFloat(account.current_balance) : 0
  const opening  = account ? parseFloat(account.opening_balance) : 0
  const liability = account ? isLiability(account.type) : false
  const disp     = account ? formatAccountBalance(balance, account.type) : null
  const accountEarmarks = account
    ? earmarks.filter((e) => e.is_active && e.account_id === account.id)
    : []

  function toggleActive() {
    if (!account) return
    patch.mutate(
      { id: account.id, patch: { is_active: !account.is_active } },
      {
        onSuccess: () => toast('Account updated.'),
        onError: () => toast('Failed to update account. Please try again.', 'error'),
      },
    )
  }
  return {
    account,
    onClose,
    TYPE_LABEL,
    liability,
    disp,
    toggleActive,
    patchPending: patch.isPending,
    opening,
    accountEarmarks,
  }
}

export type AccountDrawerModel = ReturnType<typeof useAccountDrawerController>
