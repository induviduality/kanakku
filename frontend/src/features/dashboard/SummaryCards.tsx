import NumberFlow from '@number-flow/react'
import { ClassicBalanceCard,ClassicStatCard } from '../../designs/classic/features/dashboard/ClassicSummaryCards'
import { useDesign } from '../../designs/context'

export type StatCardProps = {
  label: string
  amount: number
  format?: Parameters<typeof NumberFlow>[0]['format']
  sub?: string
  trend?: { delta: number | null; label: string }
}

export function StatCard(props: StatCardProps) {
  const { renderers } = useDesign()
  const View = renderers?.StatCard ?? ClassicStatCard
  return <View {...props} />
}

export type BalanceCardProps = {
  netWorth: number
  cash: number
  owed: number
  totalEarmarked?: number
  availableCash?: number
  isOvercommitted?: boolean
  hidden: boolean
  onToggleHidden: () => void
}

export function BalanceCard(props: BalanceCardProps) {
  const { renderers } = useDesign()
  const View = renderers?.BalanceCard ?? ClassicBalanceCard
  return <View {...props} />
}
