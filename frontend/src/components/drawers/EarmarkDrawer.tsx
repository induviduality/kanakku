import { Card } from '../../ui/components/Card'
import { useEarmarkDrawerController } from '../../features/earmarks/useEarmarkDrawerController'
import { Check, Power, Trash2 } from 'lucide-react'
import type { Account } from '../../api/accounts'
import type { PiggyBank } from '../../api/piggy_banks'
import ConfirmDialog from '../../ui/components/overlays/ConfirmDialog'
import { Drawer } from '../../ui/components/overlays/Drawer'
import type { EarmarkDrawerModel } from '../../features/earmarks/useEarmarkDrawerController'
import { Button } from '../../ui/atoms/Button'
import { Input } from '../../ui/atoms/Input'
import { Select } from '../../ui/atoms/Select'
import { Textarea } from '../../ui/atoms/Textarea'
import { FormField } from '../../ui/molecules/FormField'

export function EarmarkDrawer(props: Parameters<typeof useEarmarkDrawerController>[0]) {
  const model = useEarmarkDrawerController(props)

  return <EarmarkDrawerContent {...model} />
}

function EarmarkDrawerContent({
  confirmDelete,
  open,
  onClose,
  isEdit,
  earmark,
  isLoading,
  handleSubmit,
  handleToggle,
  name,
  setName,
  amount,
  setAmount,
  currency,
  setCurrency,
  accountId,
  setAccountId,
  assetAccounts,
  piggyBankId,
  setPiggyBankId,
  piggyBanks,
  icon,
  setIcon,
  PRESET_COLORS,
  setColor,
  color,
  notes,
  setNotes,
  createEarmarkPending,
  patchEarmarkPending,
  setDeleteOpen,
  deleteOpen,
}: EarmarkDrawerModel) {

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={isEdit ? (earmark?.name ?? 'Edit Earmark') : 'New Earmark'}
    >
      {isEdit && isLoading ? (
        <div className="drawer-list-content">
          {[0, 1, 2].map((i) => (
            <div key={i} className="loading-row" />
          ))}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="earmark-drawer-form">
          {/* Active status banner for existing earmark */}
          {isEdit && earmark && (
            <Card className="earmark-drawer-heading-row">
              <div className="inline-content">
                <span
                  className={`earmark-drawer-content ${earmark.is_active ? "earmark-drawer-content-active" : "earmark-drawer-content-inactive"}`}
                />
                <span className="earmark-drawer-caption">
                  {earmark.is_active ? 'Active Earmark' : 'Paused / Inactive'}
                </span>
              </div>
              <Button variant="unstyled"
                type="button"
                onClick={handleToggle}
                className="earmark-drawer-action"
              >
                <Power className="icon-small" />
                {earmark.is_active ? 'Pause' : 'Activate'}
              </Button>
            </Card>
          )}

          {/* Basic info */}
          <div className="form-stack">
            <FormField label="Name" labelVariant="caption">
              <Input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Emergency Fund, Laptop Savings"
                className="earmark-drawer-field"
                required
              />
            </FormField>

            <div className="form-field-grid">
              <FormField label="Amount" labelVariant="caption">
                <div className="positioned-container">
                  <span className="numeric-text earmark-drawer-text">
                    ₹
                  </span>
                  <Input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="numeric-text earmark-drawer-field-wide"
                    required
                  />
                </div>
              </FormField>

              <FormField label="Currency" labelVariant="caption">
                <Input
                  type="text"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="earmark-drawer-field-wide-w-full"
                  maxLength={5}
                  required
                />
              </FormField>
            </div>

            {/* Optional Links */}
            <div>
              <label className="field-caption earmark-drawer-account">
                Account <span className="earmark-drawer-caption-muted">(Optional tag)</span>
              </label>
              <Select
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                className="earmark-drawer-field"
              >
                <option value="">General (No account tag)</option>
                {assetAccounts.map((acc: Account) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name} ({acc.currency})
                  </option>
                ))}
              </Select>
              <p className="earmark-drawer-field-help">
                Conceptually links this earmark to an account. Real balance is not reduced.
              </p>
            </div>

            <div>
              <label className="field-caption earmark-drawer-account">
                Savings Goal / Piggy Bank{' '}
                <span className="earmark-drawer-caption-muted">(Optional)</span>
              </label>
              <Select
                value={piggyBankId}
                onChange={(e) => setPiggyBankId(e.target.value)}
                className="earmark-drawer-field"
              >
                <option value="">None</option>
                {piggyBanks
                  .filter((p: PiggyBank) => p.currency === currency)
                  .map((pig: PiggyBank) => (
                    <option key={pig.id} value={pig.id}>
                      {pig.name} (Target: ₹{parseFloat(pig.target_amount).toLocaleString('en-IN')})
                    </option>
                  ))}
              </Select>
              <p className="earmark-drawer-field-help">
                Directly funds this goal without requiring a transfer transaction.
              </p>
            </div>

            {/* Customization: Icon & Color */}
            <div className="form-field-grid">
              <FormField label="Icon / Emoji" labelVariant="caption">
                <Input
                  type="text"
                  value={icon}
                  onChange={(e) => setIcon(e.target.value)}
                  placeholder="e.g. 🛡️, 💻, ✈️"
                  className="earmark-drawer-field-center-wide"
                  maxLength={10}
                />
              </FormField>

              <FormField label="Color Tag" labelVariant="caption">
                <div className="earmark-drawer-row">
                  {PRESET_COLORS.map((c) => (
                    <Button variant="unstyled"
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className="earmark-drawer-choice"
                      style={{ backgroundColor: c }}
                    >
                      {color === c && <Check className="earmark-drawer-icon" />}
                    </Button>
                  ))}
                </div>
              </FormField>
            </div>

            <FormField label="Notes" labelVariant="caption">
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional notes or context..."
                rows={2}
                className="earmark-drawer-notes"
              />
            </FormField>
          </div>

          {/* Form buttons */}
          <div className="earmark-drawer-row-centered">
            <Button
              type="submit"
              disabled={createEarmarkPending || patchEarmarkPending}
              className="kk-btn earmark-drawer-action-layout"
            >
              {isEdit ? 'Save changes' : 'Create Earmark'}
            </Button>
            <Button variant="unstyled"
              type="button"
              onClick={onClose}
              className="kk-btn kk-btn-secondary earmark-drawer-cancel"
            >
              Cancel
            </Button>
          </div>

          {/* Delete action for edit mode */}
          {isEdit && earmark && (
            <div className="earmark-drawer-content-bordered">
              <Button variant="unstyled"
                type="button"
                onClick={() => setDeleteOpen(true)}
                className="earmark-drawer-delete-earmark"
              >
                <Trash2 className="icon-small" /> Delete earmark
              </Button>
            </div>
          )}
        </form>
      )}

      {isEdit && earmark && (
        <ConfirmDialog
          open={deleteOpen}
          title="Delete Earmark"
          description={`Delete "${earmark.name}"? The earmarked amount will be released back to available cash. This can be undone within 30 days.`}
          confirmLabel="Delete"
          isDestructive
          onConfirm={confirmDelete}
          onCancel={() => setDeleteOpen(false)}
        />
      )}
    </Drawer>
  )
}
