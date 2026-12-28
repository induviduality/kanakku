import { ChevronDown,ChevronRight,Pencil,Trash2 } from 'lucide-react'
import {
type Account
} from '../../../api/accounts'
import ConfirmDialog from '../../../components/ConfirmDialog'
import { EmptyState } from '../../../components/EmptyState'
import EntityModal from '../../../components/EntityModal'
import { AccountDrawer } from '../../../components/drawers/AccountDrawer'
import { PaymentMethodsPanel } from '../../../features/accounts/PaymentMethodsPanel'
import type { AccountsPageModel } from '../../../features/accounts/useAccountsPageController'
import { formatAccountBalance,TONE_CLASS } from '../../../lib/balance'
import { Button } from '../../../ui/atoms/Button'
import { Input } from '../../../ui/atoms/Input'
import { Select } from '../../../ui/atoms/Select'
import { FormField } from '../../../ui/molecules/FormField'
import { CollectionHeader } from '../../../ui/templates/CollectionHeader'
import { CollectionPage } from '../../../ui/templates/CollectionPage'

export function ClassicAccountsPage({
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
  drawerAccount,
}: AccountsPageModel) {

  return (
    <CollectionPage
      className="p-6 max-w-4xl mx-auto"
      header={
        <CollectionHeader
          title="Accounts"
          actions={
            <Button variant="unstyled"
              onClick={() => setCreateOpen(true)}
              className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Add account
            </Button>
          }
        />
      }
    >

      {isLoading ? (
        <p className="text-gray-500">Loading accounts…</p>
      ) : (
        <div className="space-y-4">
          {accounts.length === 0 && (
            <EmptyState title="No accounts yet" description="Add your first account to start tracking finances." />
          )}
          {accounts.map((acc) => {
            const disp = formatAccountBalance(parseFloat(acc.current_balance), acc.type)
            return (
            <div key={acc.id} className="border border-gray-200 rounded-lg bg-white">
              <div className="flex items-center justify-between p-4">
                <div
                  className="cursor-pointer flex-1 min-w-0 mr-3"
                  onClick={() => setDrawerAccount(acc)}
                >
                  <p className="font-medium text-gray-900">{acc.name}</p>
                  <p className="text-sm text-gray-500">
                    {acc.type.replace('_', ' ')} · {acc.currency}{' '}
                    <span className={TONE_CLASS[disp.tone]}>{disp.label}</span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {acc.type !== 'credit_card' && (
                    <Button variant="unstyled"
                      onClick={() =>
                        setExpandedId(expandedId === acc.id ? null : acc.id)
                      }
                      className="p-1.5 rounded text-fg-muted hover:text-fg hover:bg-surface-2 transition-colors"
                      aria-expanded={expandedId === acc.id}
                      aria-label={`${expandedId === acc.id ? 'Hide' : 'Show'} payment methods for ${acc.name}`}
                      title="Payment methods"
                    >
                      {expandedId === acc.id ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    </Button>
                  )}
                  <Button variant="unstyled"
                    onClick={() => openEdit(acc)}
                    className="p-1.5 rounded text-fg-muted hover:text-fg hover:bg-surface-2 transition-colors"
                    title="Edit"
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button variant="unstyled"
                    onClick={() => setDeleteTarget(acc)}
                    className="p-1.5 rounded text-fg-muted hover:text-negative-dim hover:bg-negative/10 transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {expandedId === acc.id && (
                <div className="px-4 pb-4">
                  <PaymentMethodsPanel account={acc} />
                </div>
              )}
            </div>
          )})}
        </div>
      )}

      {/* Create modal */}
      <EntityModal open={createOpen} onClose={() => setCreateOpen(false)} title="Add account">
        <form onSubmit={handleCreate} className="space-y-4">
          <FormField label="Name" htmlFor="acc-name">
            <Input variant="unstyled"
              id="acc-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </FormField>
          <FormField label="Type" htmlFor="acc-type">
            <Select variant="unstyled"
              id="acc-type"
              value={type}
              onChange={(e) => setType(e.target.value as Account['type'])}
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </FormField>
          <div>
            <label htmlFor="acc-opening-balance" className="block text-sm font-medium text-gray-700">
              {type === 'credit_card' || type === 'loan' ? 'Current outstanding' : 'Opening balance'}
            </label>
            <Input variant="unstyled"
              id="acc-opening-balance"
              type="number"
              step="any"
              value={openingBalance}
              onChange={(e) => setOpeningBalance(e.target.value)}
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {(type === 'credit_card' || type === 'loan') && (
              <p className="mt-1 text-xs text-gray-500">
                Amount you currently owe, as a positive number — shown as “due”.
              </p>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="unstyled" type="button" onClick={() => setCreateOpen(false)} className="text-sm text-gray-500 hover:text-gray-700">
              Cancel
            </Button>
            <Button variant="unstyled"
              type="submit"
              disabled={createAccountPending}
              className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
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
        <form onSubmit={handleEdit} className="space-y-4">
          <FormField label="Name" htmlFor="edit-acc-name">
            <Input variant="unstyled"
              id="edit-acc-name"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              required
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </FormField>
          <div className="flex items-center gap-2">
            <Input variant="unstyled"
              id="edit-acc-active"
              type="checkbox"
              checked={editActive}
              onChange={(e) => setEditActive(e.target.checked)}
              className="rounded border-gray-300"
            />
            <label htmlFor="edit-acc-active" className="text-sm text-gray-700">Active</label>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="unstyled" type="button" onClick={() => setEditTarget(null)} className="text-sm text-gray-500 hover:text-gray-700">
              Cancel
            </Button>
            <Button variant="unstyled"
              type="submit"
              disabled={patchAccountPending}
              className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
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

      <AccountDrawer account={drawerAccount} onClose={() => setDrawerAccount(null)} />
    </CollectionPage>
  )
}
