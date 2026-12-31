import { AccountRow } from '../components/accounts/AccountRow'
import { AccountDrawer } from '../components/drawers/AccountDrawer'
import { useAccountsPageController } from '../features/accounts/useAccountsPageController'
import type { Account } from '../api/accounts'
import ConfirmDialog from '../ui/components/overlays/ConfirmDialog'
import { EmptyState } from '../ui/molecules/EmptyState'
import EntityModal from '../ui/components/overlays/EntityModal'
import type { AccountsPageModel } from '../features/accounts/useAccountsPageController'
import { Button } from '../ui/atoms/Button'
import { Input } from '../ui/atoms/Input'
import { Select } from '../ui/atoms/Select'
import { FormField } from '../ui/molecules/FormField'
import { CollectionHeader } from '../ui/templates/CollectionHeader'
import { CollectionPage } from '../ui/templates/CollectionPage'

export default function Accounts() {
  const model = useAccountsPageController()

  const { drawerAccount, setDrawerAccount } = model
  return (
    <>
      <AccountsPageContent {...model} />
      <AccountDrawer account={drawerAccount} onClose={() => setDrawerAccount(null)} />
    </>
  )
}

function AccountsPageContent({
  confirmDelete,
  setCreateOpen,
  isLoading,
  accounts,
  setDrawerAccount,
  setExpandedId,
  expandedId,
  openEdit,
  setDeleteTarget,
  createOpen,
  handleCreate,
  name,
  setName,
  type,
  setType,
  currency,
  setCurrency,
  openingBalance,
  setOpeningBalance,
  createAccountPending,
  editTarget,
  setEditTarget,
  handleEdit,
  editName,
  setEditName,
  editActive,
  setEditActive,
  patchAccountPending,
  deleteTarget,
}: AccountsPageModel) {

  return (
    <CollectionPage
      className="accounts-content"
      header={
        <CollectionHeader
          title="Accounts"
          actions={
            <Button variant="unstyled"
              onClick={() => setCreateOpen(true)}
              className="form-submit-action"
            >
              Add account
            </Button>
          }
        />
      }
    >

      {isLoading ? (
        <p className="muted-text">Loading accounts…</p>
      ) : (
        <div className="form-stack">
          {accounts.length === 0 && (
            <EmptyState title="No accounts yet" description="Add your first account to start tracking finances." />
          )}
          {accounts.map(acc => (
            <AccountRow key={acc.id} acc={acc} expanded={expandedId === acc.id} onOpen={() => setDrawerAccount(acc)} onEdit={() => openEdit(acc)} onDelete={() => setDeleteTarget(acc)} onTogglePaymentMethods={() => setExpandedId(expandedId === acc.id ? null : acc.id)} />
          ))}
        </div>
      )}

      {/* Create modal */}
      <EntityModal open={createOpen} onClose={() => setCreateOpen(false)} title="Add account">
        <form onSubmit={handleCreate} className="form-stack">
          <FormField label="Name" htmlFor="acc-name">
            <Input variant="unstyled"
              id="acc-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="field-control-focus"
            />
          </FormField>
          <FormField label="Type" htmlFor="acc-type">
            <Select variant="unstyled"
              id="acc-type"
              value={type}
              onChange={(e) => setType(e.target.value as Account['type'])}
              className="field-control-focus"
            >
              <option value="bank">Bank</option>
              <option value="cash">Cash</option>
              <option value="credit_card">Credit card</option>
              <option value="loan">Loan</option>
            </Select>
          </FormField>
          <FormField label="Currency" htmlFor="acc-currency">
            <Input variant="unstyled"
              id="acc-currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="field-control-focus"
            />
          </FormField>
          <div>
            <label htmlFor="acc-opening-balance" className="field-label-standard">
              {type === 'credit_card' || type === 'loan' ? 'Current outstanding' : 'Opening balance'}
            </label>
            <Input variant="unstyled"
              id="acc-opening-balance"
              type="number"
              step="any"
              value={openingBalance}
              onChange={(e) => setOpeningBalance(e.target.value)}
              className="field-control-focus"
            />
            {(type === 'credit_card' || type === 'loan') && (
              <p className="accounts-caption">
                Amount you currently owe, as a positive number — shown as “due”.
              </p>
            )}
          </div>
          <div className="form-actions">
            <Button variant="unstyled" type="button" onClick={() => setCreateOpen(false)} className="action-cancel">
              Cancel
            </Button>
            <Button variant="unstyled"
              type="submit"
              disabled={createAccountPending}
              className="submit-action"
            >
              {createAccountPending ? 'Creating…' : 'Create'}
            </Button>
          </div>
        </form>
      </EntityModal>

      {/* Edit modal */}
      <EntityModal
        open={!!editTarget}
        onClose={() => setEditTarget(null)}
        title="Edit account"
      >
        <form onSubmit={handleEdit} className="form-stack">
          <FormField label="Name" htmlFor="edit-acc-name">
            <Input variant="unstyled"
              id="edit-acc-name"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              required
              className="field-control-focus"
            />
          </FormField>
          <div className="inline-content">
            <Input variant="unstyled"
              id="edit-acc-active"
              type="checkbox"
              checked={editActive}
              onChange={(e) => setEditActive(e.target.checked)}
              className="accounts-edit-acc-active"
            />
            <label htmlFor="edit-acc-active" className="accounts-active">Active</label>
          </div>
          <div className="form-actions">
            <Button variant="unstyled" type="button" onClick={() => setEditTarget(null)} className="action-cancel">
              Cancel
            </Button>
            <Button variant="unstyled"
              type="submit"
              disabled={patchAccountPending}
              className="submit-action"
            >
              {patchAccountPending ? 'Saving…' : 'Save'}
            </Button>
          </div>
        </form>
      </EntityModal>

      {/* Delete confirm */}
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete account"
        description={`Delete "${deleteTarget?.name}"? This action can be undone within 30 days.`}
        confirmLabel="Delete"
        isDestructive
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

    </CollectionPage>
  )
}
