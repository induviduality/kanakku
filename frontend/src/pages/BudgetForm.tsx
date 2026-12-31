import { useBudgetFormPageController } from '../features/budgets/useBudgetFormPageController'
import { useState } from 'react'
import type { EditScope } from '../api/budgets'
import Autocomplete from '../ui/components/selection/Autocomplete'
import EntityModal from '../ui/components/overlays/EntityModal'
import { BudgetCoreFields, BudgetDateFields } from '../components/budgets/BudgetFields'
import { BudgetRecurrenceSelect } from '../components/budgets/BudgetRecurrenceFields'
import type { BudgetFormPageModel } from '../features/budgets/useBudgetFormPageController'
import { Button } from '../ui/atoms/Button'
import { Input } from '../ui/atoms/Input'
import { FormPage } from '../ui/templates/FormPage'

export default function BudgetFormPage() {
  const model = useBudgetFormPageController()

  return <BudgetFormPageContent {...model} />
}

const LABEL_CLS = 'field-label-standard'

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
      <div className="form-stack">
        <label className="scope-dialog-also-affect-the-current">
          <Input variant="unstyled"
            type="checkbox"
            checked={affectCurrent}
            onChange={(e) => setAffectCurrent(e.target.checked)}
          />
          Also affect the current period?
        </label>
        <p className="secondary-caption">
          {affectCurrent
            ? 'Changes will apply to the current and all future periods.'
            : 'Changes will only apply to future periods.'}
        </p>
        <div className="form-actions">
          <Button variant="unstyled" onClick={onCancel} className="secondary-text">Cancel</Button>
          <Button variant="unstyled"
            onClick={() => onConfirm(affectCurrent ? 'current_and_future' : 'future_only')}
            className="compact-primary-action"
          >
            Save
          </Button>
        </div>
      </div>
    </EntityModal>
  )
}

function BudgetFormPageContent({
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
      className="budget-form-content"
      heading={
        <h1 className="budget-form-heading">
          {isEdit ? 'Edit budget' : 'New budget'}
        </h1>
      }
    >

      <form onSubmit={handleSubmit} className="form-stack">
        <BudgetCoreFields name={name} amount={amount} currency={currency} onNameChange={setName} onAmountChange={setAmount} onCurrencyChange={setCurrency} />

        {!isEdit && (
          <div>
            <label className={LABEL_CLS}>Type</label>
            <div className="budget-form-row">
              {(['adhoc', 'recurring'] as const).map((t) => (
                <label key={t} className="budget-form-label">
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
            <div className="field-control">
              <Autocomplete
                options={categories.filter(c => !c.deleted_at).map(c => ({ id: c.id, label: c.icon ? `${c.icon} ${c.name}` : c.name }))}
                value={selectedCat}
                onChange={setSelectedCat}
                placeholder="Search category…"
              />
            </div>
          </div>
        )}

        {error && <p role="alert" className="form-error">{error}</p>}

        <div className="budget-form-row-layout">
          <Button variant="unstyled"
            type="button"
            onClick={() => navigate({ to: '/budgets' })}
            className="action-cancel"
          >
            Cancel
          </Button>
          <Button variant="unstyled"
            type="submit"
            disabled={createBudgetPending || patchBudgetPending}
            className="budget-form-action"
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
