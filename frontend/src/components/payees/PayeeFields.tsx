import type { Payee } from '../../api/payees'
import { Input } from '../../ui/atoms/Input'
import { Select } from '../../ui/atoms/Select'
import { FormField } from '../../ui/molecules/FormField'

export interface PayeeFieldsProps {
  idPrefix: string
  name: string
  type: Payee['type']
  notes: string
  setName: (value: string) => void
  setType: (value: Payee['type']) => void
  setNotes: (value: string) => void
}

const controlClass = 'mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500'

export function PayeeFields({ idPrefix, name, type, notes, setName, setType, setNotes }: PayeeFieldsProps) {
  return (
    <>
      <FormField label="Name" htmlFor={`${idPrefix}-name`}>
        <Input variant="unstyled" id={`${idPrefix}-name`} value={name} onChange={e => setName(e.target.value)} required className={controlClass} />
      </FormField>
      <FormField label="Type" htmlFor={`${idPrefix}-type`}>
        <Select variant="unstyled" id={`${idPrefix}-type`} value={type} onChange={e => setType(e.target.value as Payee['type'])} className={controlClass}>
          <option value="merchant">Merchant</option>
          <option value="person">Person</option>
          <option value="business">Business</option>
          <option value="other">Other</option>
        </Select>
      </FormField>
      <FormField label="Notes" htmlFor={`${idPrefix}-notes`}>
        <Input variant="unstyled" id={`${idPrefix}-notes`} value={notes} onChange={e => setNotes(e.target.value)} className={controlClass} />
      </FormField>
    </>
  )
}
