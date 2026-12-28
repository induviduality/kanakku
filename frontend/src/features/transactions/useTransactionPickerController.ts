import { useQueryClient } from '@tanstack/react-query'
import { useEffect,useMemo,useState } from 'react'
import { useAccounts } from '../../api/accounts'
import { usePayees } from '../../api/payees'
import { useTransactions,type Transaction } from '../../api/transactions'

export interface TransactionPickerProps {
  type: 'income' | 'expense'
  value: string | string[]
  onChange: (value: string | string[]) => void
  multiple?: boolean
  excludeIds?: string[]
  placeholder?: string
  className?: string
}

type Tier = 'local' | 'all'

function useDateAnchor(daysBack: number): string {
  return useMemo(() => {
    const d = new Date()
    d.setDate(d.getDate() - daysBack)
    return d.toISOString().split('T')[0]
  }, [daysBack])
}

export function useTransactionPickerController({
  type,
  value,
  onChange,
  multiple = false,
  excludeIds = [],
  placeholder = 'Search transactions…',
  className = '',
}: TransactionPickerProps) {
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [tier, setTier] = useState<Tier>('local')
  const queryClient = useQueryClient()

  // Debounce query input
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query), 300)
    return () => clearTimeout(t)
  }, [query])

  // Reset tier escalation when the query changes
  useEffect(() => {
    setTier('local')
  }, [debouncedQuery])

  const from3m = useDateAnchor(90)
  const from1y = useDateAnchor(365)

  const { data: accountsData } = useAccounts()
  const { data: payeesData } = usePayees()

  // Tier-1: last 3 months, loaded upfront
  const { data: tier1Data } = useTransactions({ type, from: from3m }, 200)
  const pool: Transaction[] = tier1Data?.items ?? []

  // Client-side filter on tier-1 pool
  const clientFiltered = useMemo(() => {
    const q = debouncedQuery.toLowerCase()
    return pool.filter(
      (t) =>
        !excludeIds.includes(t.id) &&
        (!q || (t.description ?? '').toLowerCase().includes(q)),
    )
  }, [pool, debouncedQuery, excludeIds])

  const noClientMatches = debouncedQuery.length >= 2 && clientFiltered.length === 0

  // Tier-2: last year, triggered automatically when client has no matches
  const { data: tier2Data, isFetching: tier2Fetching } = useTransactions(
    { type, from: from1y, q: debouncedQuery },
    100,
    undefined,
    { enabled: noClientMatches && tier === 'local' },
  )
  const tier2Items = useMemo(
    () => (tier2Data?.items ?? []).filter((t) => !excludeIds.includes(t.id)),
    [tier2Data, excludeIds],
  )

  // Tier-3: all time, triggered by user clicking "Search all transactions"
  const { data: tier3Data, isFetching: tier3Fetching } = useTransactions(
    { type, q: debouncedQuery },
    100,
    undefined,
    { enabled: tier === 'all' && debouncedQuery.length >= 2 },
  )
  const tier3Items = useMemo(
    () => (tier3Data?.items ?? []).filter((t) => !excludeIds.includes(t.id)),
    [tier3Data, excludeIds],
  )

  // Name lookup maps
  const accountMap = useMemo(() => {
    const m: Record<string, string> = {}
    for (const a of accountsData ?? []) m[a.id] = a.name
    return m
  }, [accountsData])

  const payeeMap = useMemo(() => {
    const m: Record<string, string> = {}
    for (const p of payeesData ?? []) m[p.id] = p.name
    return m
  }, [payeesData])

  // Decide which list to show
  const activeItems: Transaction[] =
    tier === 'all' ? tier3Items : noClientMatches ? tier2Items : clientFiltered
  const isFetching = tier2Fetching || tier3Fetching

  const showSearchAllButton =
    noClientMatches &&
    !tier2Fetching &&
    tier === 'local' &&
    tier2Data !== undefined &&
    tier2Items.length === 0

  // Status label
  let statusLabel: string | null = null
  if (!debouncedQuery) {
    statusLabel = 'Showing last 3 months'
  } else if (tier === 'all' && tier3Data) {
    statusLabel = `All-time results for '${debouncedQuery}'`
  } else if (noClientMatches && tier2Data && tier2Items.length > 0) {
    statusLabel = 'Results from the last year'
  }

  // Selection helpers
  const selectedIds = Array.isArray(value) ? value : value ? [value] : []

  function handleSelect(t: Transaction) {
    // Prime the per-transaction cache so consumers can resolve the picked
    // transaction's amount/label even when it falls outside their own pools
    // (e.g. tier-2/tier-3 search results older than 3 months).
    queryClient.setQueryData(['transaction', t.id], t)
    if (multiple) {
      const next = selectedIds.includes(t.id)
        ? selectedIds.filter((x) => x !== t.id)
        : [...selectedIds, t.id]
      onChange(next)
    } else {
      onChange(t.id)
    }
  }
  return {
    className,
    query,
    setQuery,
    placeholder,
    statusLabel,
    isFetching,
    tier,
    activeItems,
    accountMap,
    payeeMap,
    selectedIds,
    handleSelect,
    multiple,
    showSearchAllButton,
    setTier,
    tier3Fetching,
    tier3Data,
    tier3Items,
    debouncedQuery,
    tier1Data,
    type,
  }
}

export type TransactionPickerModel = ReturnType<typeof useTransactionPickerController>
