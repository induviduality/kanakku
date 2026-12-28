import { ClassicImportTransactionComparison } from '../../designs/classic/features/imports/ClassicImportTransactionComparison'
import { useDesign } from '../../designs/context'

interface Props {
  description: string | null
  date: string
  amount: string | number
  type: string
  imported?: boolean
}

export type ImportTransactionComparisonProps = Props

export function ImportTransactionComparison(props: ImportTransactionComparisonProps) {
  const { renderers } = useDesign()
  const View = renderers?.ImportTransactionComparison ?? ClassicImportTransactionComparison
  return <View {...props} />
}
