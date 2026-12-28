import { useState } from 'react'
import type { EditScope } from '../../../api/budgets'
import Autocomplete from '../../../ui/components/selection/Autocomplete'
import EntityModal from '../../../ui/components/overlays/EntityModal'
import { BudgetCoreFields,BudgetDateFields } from '../../../features/budgets/BudgetFields'
import { BudgetRecurrenceSelect } from '../../../features/budgets/BudgetRecurrenceFields'
import type { BudgetFormPageModel } from '../../../features/budgets/useBudgetFormPageController'
import { Button } from '../../../ui/atoms/Button'
import { Input } from '../../../ui/atoms/Input'
import { FormPage } from '../../../ui/templates/FormPage'

const LABEL_CLS = 'block text-sm font-medium text-gray-700'

function ScopeDialog({
  open,
  onConfirm,
  onCancel,
}: {
  open: boolean
  onConfirm: (scope: EditScope) => void
  onCancel: () => void
}) {
  const [affectCurrent, setAffectCurrent] = useState(true)

  return (
    <EntityModal open={open} onClose={onCancel} title="Edit recurring budget">
      <div className="space-y-4">
        <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-700">
          <Input variant="unstyled"
            type="checkbox"
            checked={affectCurrent}
            onChange={(e) => setAffectCurrent(e.target.checked)}
          />
          Also affect the current period?
        </label>
        <p className="text-xs text-gray-400">
          {affectCurrent
            ? 'Changes will apply to the current and all future periods.'
            : 'Changes will only apply to future periods.'}
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="unstyled" onClick={onCancel} className="text-sm text-gray-500">Cancel</Button>
          <Button variant="unstyled"
            onClick={() => onConfirm(affectCurrent ? 'current_and_future' : 'future_only')}
            className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Save
          </Button>
        </div>
      </div>
    </EntityModal>
  )
}

export function ClassicBudgetFormPage({
  isEdit,
  handleSubmit,
  name,
  amount,
  currency,
  setName,
  setAmount,
  setCurrency,
  type,
  setType,
  existing,
  rrule,
  setRrule,
  startDate,
  endDate,
  setStartDate,
  setEndDate,
  categories,
  selectedCat,
  setSelectedCat,
  error,
  navigate,
  createBudgetPending,
  patchBudgetPending,
  scopeOpen,
  handleScopeConfirm,
  setScopeOpen,
}: BudgetFormPageModel) {

  return (
    <FormPage
      className="p-6 max-w-xl mx-auto"
      heading={
        <h1 className="text-2xl font-bold text-gray-900 mb-6">
          {isEdit ? 'Edit budget' : 'New budget'}
        </h1>
      }
    >

      <form onSubmit={handleSubmit} className="space-y-4">
        <BudgetCoreFields name={name} amount={amount} currency={currency} onNameChange={setName} onAmountChange={setAmount} onCurrencyChange={setCurrency} />

        {!isEdit && (
          <div>
            <label className={LABEL_CLS}>Type</label>
            <div className="flex gap-4 mt-1">
              {(['adhoc', 'recurring'] as const).map((t) => (
                <label key={t} className="flex items-center gap-1.5 cursor-pointer text-sm">
                  <Input variant="unstyled"
                    type="radio"
                    name="budget-type"
                    value={t}
                    checked={type === t}
                    onChange={() => setType(t)}
                  />
                  {t === 'adhoc' ? 'Ad-hoc' : 'Recurring'}
                </label>
              ))}
            </div>
          </div>
        )}

        {(type === 'recurring' || existing?.type === 'recurring') && <BudgetRecurrenceSelect rrule={rrule} setRrule={setRrule} />}

        <BudgetDateFields startDate={startDate} endDate={endDate} onStartChange={setStartDate} onEndChange={setEndDate} />

        {categories.length > 0 && (
          <div>
            <label className={LABEL_CLS}>Category</label>
            <div className="mt-1">
              <Autocomplete
                options={categories.filter(c => !c.deleted_at).map(c => ({ id: c.id, label: c.icon ? `${c.icon} ${c.name}` : c.name }))}
                value={selectedCat}
                onChange={setSelectedCat}
                placeholder="Search category…"
              />
            </div>
          </div>
        )}

        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

        <div className="flex gap-3 pt-2">
          <Button variant="unstyled"
            type="button"
            onClick={() => navigate({ to: '/budgets' })}
            className="text-sm text-gray-500 hover:text-gray-700"
          >
            Cancel
          </Button>
          <Button variant="unstyled"
            type="submit"
            disabled={createBudgetPending || patchBudgetPending}
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {(createBudgetPending || patchBudgetPending)
              ? 'Saving…'
              : isEdit
              ? 'Save changes'
              : 'Create budget'}
          </Button>
        </div>
      </form>

      <ScopeDialog
        open={scopeOpen}
        onConfirm={handleScopeConfirm}
        onCancel={() => setScopeOpen(false)}
      />
    </FormPage>
  )
}
