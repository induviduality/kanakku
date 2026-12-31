import { usePaymentMethodsPanelController } from '../../features/accounts/usePaymentMethodsPanelController'
import { Plus, Trash2 } from 'lucide-react'
import type { PaymentMethod } from '../../api/accounts'
import ConfirmDialog from '../../ui/components/overlays/ConfirmDialog'
import EntityModal from '../../ui/components/overlays/EntityModal'
import type { PaymentMethodsPanelModel } from '../../features/accounts/usePaymentMethodsPanelController'
import { Button } from '../../ui/atoms/Button'
import { Input } from '../../ui/atoms/Input'
import { Select } from '../../ui/atoms/Select'
import DataTable from '../../ui/components/collections/DataTable'
import type { Column } from '../../ui/components/collections/DataTable'
import { FormField } from '../../ui/molecules/FormField'

export function PaymentMethodsPanel(props: Parameters<typeof usePaymentMethodsPanelController>[0]) {
  const model = usePaymentMethodsPanelController(props)

  return <PaymentMethodsPanelContent {...model} />
}

function PaymentMethodsPanelContent({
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
          {pm.upi_app && <span className="detail-currency">· {pm.upi_app}</span>}
        </span>
      ),
    },
  ]

  return (
    <div className="payment-methods-panel-content">
      <div className="compact-heading-row">
        <h3 className="payment-methods-panel-payment-methods">Payment methods</h3>
        <Button variant="unstyled"
          onClick={() => setAddOpen(true)}
          className="payment-methods-panel-add-payment-method"
          title="Add payment method"
        >
          <Plus className="icon-standard" />
        </Button>
      </div>

      {isLoading ? (
        <p className="secondary-caption">Loading…</p>
      ) : (
        <DataTable
          columns={cols}
          rows={methods}
          keyField="id"
          emptyMessage="No payment methods yet."
          actions={(pm) => (
            <Button variant="unstyled"
              onClick={() => setDeleteTarget(pm)}
              className="action-icon-delete"
              title="Delete"
            >
              <Trash2 className="icon-standard" />
            </Button>
          )}
        />
      )}

      <EntityModal open={addOpen} onClose={() => setAddOpen(false)} title="Add payment method">
        <form onSubmit={handleAddPm} className="form-stack">
          <FormField label="Name" htmlFor="pm-name">
            <Input variant="unstyled"
              id="pm-name"
              value={pmName}
              onChange={(e) => setPmName(e.target.value)}
              required
              className="field-control-focus"
            />
          </FormField>
          <FormField label="Type" htmlFor="pm-type">
            <Select variant="unstyled"
              id="pm-type"
              value={pmType}
              onChange={(e) => { setPmType(e.target.value as PaymentMethod['type']); setPmUpiApp('') }}
              className="field-control-focus"
            >
              <option value="debit_card">Debit card</option>
              <option value="netbanking">Netbanking</option>
              <option value="upi">UPI</option>
            </Select>
          </FormField>
          {pmType === 'upi' && (
            <div>
              <label htmlFor="pm-upi-app" className="field-label-standard">
                UPI app <span className="payment-methods-panel-text">(optional)</span>
              </label>
              <Input variant="unstyled"
                id="pm-upi-app"
                value={pmUpiApp}
                onChange={(e) => setPmUpiApp(e.target.value)}
                placeholder="e.g. GPay, PhonePe, Paytm"
                className="field-control-focus"
              />
            </div>
          )}
          <div className="form-actions">
            <Button variant="unstyled" type="button" onClick={() => setAddOpen(false)} className="action-cancel">
              Cancel
            </Button>
            <Button variant="unstyled"
              type="submit"
              disabled={createPmPending}
              className="submit-action"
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
