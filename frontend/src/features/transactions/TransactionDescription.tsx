import type { MouseEvent } from 'react'
import { ClassicTransactionDescription } from '../../designs/classic/features/transactions/ClassicTransactionDescription'
import { useDesign } from '../../designs/context'

interface Props {
  description: string | null
  isSplit: boolean
  isSplitShare: boolean
  editing: boolean
  value: string
  onChange: (value: string) => void
  onSave: () => void
  onCancel: () => void
  onStart: (event: MouseEvent) => void
  mobile?: boolean
}

export type TransactionDescriptionProps = Props

export function TransactionDescription(props: TransactionDescriptionProps) {
  const { renderers } = useDesign()
  const View = renderers?.TransactionDescription ?? ClassicTransactionDescription
  return <View {...props} />
}
