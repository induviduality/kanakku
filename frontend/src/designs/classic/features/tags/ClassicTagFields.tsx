import { Input } from '../../../../ui/atoms/Input'
import { FormField } from '../../../../ui/molecules/FormField'

import type { TagFieldsProps } from '../../../../features/tags/TagFields'

export function ClassicTagFields({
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
