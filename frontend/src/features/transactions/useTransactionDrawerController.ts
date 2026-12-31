import { useState } from 'react'
import { useAccounts } from '../../api/accounts'
import { useGetBudgets } from '../../api/budgets'
import { useCategories } from '../../api/categories'
import { usePayees } from '../../api/payees'
import { useGetSplit } from '../../api/splits'
import { useTags } from '../../api/tags'
import type { Transaction,TransactionType } from '../../api/transactions'

const TYPE_LABEL: Record<TransactionType, string> = {
  expense:         'expense',
  income:          'income',
  transfer:        'transfer',
  opening_balance: 'opening balance',
}

function useLookupMaps() {
  const { data: accounts   = [] } = useAccounts()
  const { data: payees     = [] } = usePayees()
  const { data: categories = [] } = useCategories()
  const { data: tags       = [] } = useTags()
  const { data: budgets    = [] } = useGetBudgets(false)

  const accountMap  = Object.fromEntries(accounts.map(a  => [a.id,  a.name]))
  const payeeMap    = Object.fromEntries(payees.map(p    => [p.id,  p.name]))
  const categoryMap = Object.fromEntries(categories.map(c => [c.id, c.name]))
  const tagMap      = Object.fromEntries(tags.map(t      => [t.id,  t.name]))
  const budgetMap   = Object.fromEntries(budgets.map(b   => [b.id,  b.name]))

  return { accountMap, payeeMap, categoryMap, tagMap, budgetMap }
}

interface Props {
  transaction: Transaction | null
  splitId?: string | null
  splitTitle?: string | null
  onClose: () => void
}

export function useTransactionDrawerController({ transaction: txn, splitId, splitTitle, onClose }: Props) {
  const { accountMap, payeeMap, categoryMap, tagMap, budgetMap } = useLookupMaps()
  const { data: split } = useGetSplit(splitId ?? txn?.split_id ?? null)
  const [splitDrawerOpen, setSplitDrawerOpen] = useState(false)

  const resolvedSplitId = splitId ?? txn?.split_id ?? null

  const amount = txn ? parseFloat(txn.amount) : 0
  const isExpense        = txn?.type === 'expense'
  const isTransfer       = txn?.type === 'transfer'
  const isOpeningBalance = txn?.type === 'opening_balance'
  return {
    txn,
    onClose,
    isExpense,
    isOpeningBalance,
    isTransfer,
    amount,
    TYPE_LABEL,
    accountMap,
    payeeMap,
    categoryMap,
    tagMap,
    budgetMap,
    split,
    setSplitDrawerOpen,
    splitTitle,
    splitDrawerOpen,
    resolvedSplitId,
  }
}

export type TransactionDrawerModel = ReturnType<typeof useTransactionDrawerController>
