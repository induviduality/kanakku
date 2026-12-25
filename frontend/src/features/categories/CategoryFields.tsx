import { FormField } from '../../ui/molecules/FormField'
import { Input } from '../../ui/atoms/Input'
import { Select } from '../../ui/atoms/Select'
import type { Category } from '../../api/categories'


export function CategoryFields({
  name, setName,
  icon, setIcon,
  color, setColor,
  applicability, setApplicability,
}: {
  name: string; setName: (v: string) => void
  icon: string; setIcon: (v: string) => void
  color: string; setColor: (v: string) => void
  applicability: Category['applicability']; setApplicability: (v: Category['applicability']) => void
}) {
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
      <div className="flex gap-3">
        <div className="flex-1">
          <label className="block text-sm font-medium text-fg-muted mb-1">Icon (emoji)</label>
          <Input
            value={icon}
            onChange={(e) => setIcon(e.target.value)}
            placeholder="🛒"
          />
        </div>
        <div className="flex-1">
          <label className="block text-sm font-medium text-fg-muted mb-1">Color</label>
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
