import type { Payee } from '../../api/payees'
import { ClassicPayeeFields } from '../../designs/classic/features/payees/ClassicPayeeFields'
import { useDesign } from '../../designs/context'

export interface PayeeFieldsProps {
  idPrefix: string
  name: string
  type: Payee['type']
  notes: string
  setName: (value: string) => void
  setType: (value: Payee['type']) => void
  setNotes: (value: string) => void
}

export function PayeeFields(props: PayeeFieldsProps) {
  const { renderers } = useDesign()
  const View = renderers?.PayeeFields ?? ClassicPayeeFields
  return <View {...props} />
}
