import { Input } from '../../ui/atoms/Input'
import { FormField } from '../../ui/molecules/FormField'

export type TagFieldsProps = {
  name: string; setName: (v: string) => void
  color: string; setColor: (v: string) => void
}

export function TagFields({
  name, setName, color, setColor,
}: TagFieldsProps) {
  return (
    <>
      <FormField label="Name" labelVariant="muted-spaced">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          placeholder="e.g. weekend, work"
          autoFocus
        />
      </FormField>
      <FormField label="Color (optional)" labelVariant="muted-spaced">
        <Input
          value={color}
          onChange={(e) => setColor(e.target.value)}
          placeholder="#6366F1"
        />
      </FormField>
    </>
  )
}
