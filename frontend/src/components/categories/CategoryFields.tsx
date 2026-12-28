import type { Category } from '../../api/categories'
import { Input } from '../../ui/atoms/Input'
import { Select } from '../../ui/atoms/Select'
import { FormField } from '../../ui/molecules/FormField'

export type CategoryFieldsProps = {
  name: string; setName: (v: string) => void
  icon: string; setIcon: (v: string) => void
  color: string; setColor: (v: string) => void
  applicability: Category['applicability']; setApplicability: (v: Category['applicability']) => void
}

export function CategoryFields({
  name, setName,
  icon, setIcon,
  color, setColor,
  applicability, setApplicability,
}: CategoryFieldsProps) {
  return (
    <>
      <FormField label="Name" labelVariant="muted-spaced">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          placeholder="e.g. Groceries"
        />
      </FormField>
      <div className="category-fields-row">
        <div className="flexible-content">
          <label className="category-fields-icon-emoji">Icon (emoji)</label>
          <Input
            value={icon}
            onChange={(e) => setIcon(e.target.value)}
            placeholder="🛒"
          />
        </div>
        <div className="flexible-content">
          <label className="category-fields-icon-emoji">Color</label>
          <Input
            value={color}
            onChange={(e) => setColor(e.target.value)}
            placeholder="#6366F1"
          />
        </div>
      </div>
      <FormField label="Applies to" labelVariant="muted-spaced">
        <Select
          value={applicability ?? ''}
          onChange={(e) => setApplicability((e.target.value as Category['applicability']) || null)}
        >
          <option value="">Any transaction</option>
          <option value="expense">Expenses only</option>
          <option value="income">Income only</option>
          <option value="both">Both</option>
        </Select>
      </FormField>
    </>
  )
}
