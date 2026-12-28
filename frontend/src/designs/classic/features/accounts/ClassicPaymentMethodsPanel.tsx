import { Plus,Trash2 } from 'lucide-react'
import type { PaymentMethod } from '../../../../api/accounts'
import ConfirmDialog from '../../../../ui/components/overlays/ConfirmDialog'
import EntityModal from '../../../../ui/components/overlays/EntityModal'
import type { PaymentMethodsPanelModel } from '../../../../features/accounts/usePaymentMethodsPanelController'
import { Button } from '../../../../ui/atoms/Button'
import { Input } from '../../../../ui/atoms/Input'
import { Select } from '../../../../ui/atoms/Select'
import DataTable,{ type Column } from '../../../../ui/components/collections/DataTable'
import { FormField } from '../../../../ui/molecules/FormField'

export function ClassicPaymentMethodsPanel({
  confirmDelete,
  setAddOpen,
  isLoading,
  methods,
  setDeleteTarget,
  addOpen,
  handleAddPm,
  pmName,
  setPmName,
  pmType,
  setPmType,
  setPmUpiApp,
  pmUpiApp,
  createPmPending,
  deleteTarget,
}: PaymentMethodsPanelModel) {

  const cols: Column<PaymentMethod>[] = [
    { key: 'name', header: 'Name', render: (pm) => pm.name },
    {
      key: 'type',
      header: 'Type',
      render: (pm) => (
        <span>
          {pm.type.replace('_', ' ')}
          {pm.upi_app && <span className="ml-1 text-fg-faint">· {pm.upi_app}</span>}
        </span>
      ),
    },
  ]

  return (
    <div className="mt-4 pl-4 border-l-2 border-indigo-100">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-medium text-gray-600">Payment methods</h3>
        <Button variant="unstyled"
          onClick={() => setAddOpen(true)}
          className="p-1 rounded text-fg-muted hover:text-fg hover:bg-surface-2 transition-colors"
          title="Add payment method"
        >
          <Plus className="w-4 h-4" />
        </Button>
      </div>

      {isLoading ? (
        <p className="text-xs text-gray-400">Loading…</p>
      ) : (
        <DataTable
          columns={cols}
          rows={methods}
          keyField="id"
          emptyMessage="No payment methods yet."
          actions={(pm) => (
            <Button variant="unstyled"
              onClick={() => setDeleteTarget(pm)}
              className="p-1.5 rounded text-fg-muted hover:text-negative-dim hover:bg-negative/10 transition-colors"
              title="Delete"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          )}
        />
      )}

      <EntityModal open={addOpen} onClose={() => setAddOpen(false)} title="Add payment method">
        <form onSubmit={handleAddPm} className="space-y-4">
          <FormField label="Name" htmlFor="pm-name">
            <Input variant="unstyled"
              id="pm-name"
              value={pmName}
              onChange={(e) => setPmName(e.target.value)}
              required
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </FormField>
          <FormField label="Type" htmlFor="pm-type">
            <Select variant="unstyled"
              id="pm-type"
              value={pmType}
              onChange={(e) => { setPmType(e.target.value as PaymentMethod['type']); setPmUpiApp('') }}
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="debit_card">Debit card</option>
              <option value="netbanking">Netbanking</option>
              <option value="upi">UPI</option>
            </Select>
          </FormField>
          {pmType === 'upi' && (
            <div>
              <label htmlFor="pm-upi-app" className="block text-sm font-medium text-gray-700">
                UPI app <span className="text-gray-400 font-normal">(optional)</span>
              </label>
              <Input variant="unstyled"
                id="pm-upi-app"
                value={pmUpiApp}
                onChange={(e) => setPmUpiApp(e.target.value)}
                placeholder="e.g. GPay, PhonePe, Paytm"
                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="unstyled" type="button" onClick={() => setAddOpen(false)} className="text-sm text-gray-500 hover:text-gray-700">
              Cancel
            </Button>
            <Button variant="unstyled"
              type="submit"
              disabled={createPmPending}
              className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {createPmPending ? 'Adding…' : 'Add'}
            </Button>
          </div>
        </form>
      </EntityModal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete payment method"
        description={`Delete "${deleteTarget?.name}"? This cannot be undone immediately.`}
        confirmLabel="Delete"
        isDestructive
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
