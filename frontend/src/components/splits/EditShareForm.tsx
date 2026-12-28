import { useEditShareFormController } from '../../features/splits/useEditShareFormController'
import Autocomplete from '../../ui/components/selection/Autocomplete'
import type { EditShareFormModel } from '../../features/splits/useEditShareFormController'
import { Button } from '../../ui/atoms/Button'
import { Input } from '../../ui/atoms/Input'

export function EditShareForm(props: Parameters<typeof useEditShareFormController>[0]) {
  const model = useEditShareFormController(props)

  return <EditShareFormContent {...model} />
}

function EditShareFormContent({
  payeeOptions, payeeId, setPayeeId, onCreatePayee,
  amount, setAmount, error, onDone, handleSave, saving,
}: EditShareFormModel) {
  return (
    <div className="edit-share-form-overlay">
      <div className="edit-share-form-stack">
        <h3 className="edit-share-form-edit-share">Edit share</h3>
        <div>
          <label className="field-label-muted">Payee</label>
          <Autocomplete
            options={payeeOptions}
            value={payeeId}
            onChange={setPayeeId}
            placeholder="Search or create payee…"
            onInlineCreate={onCreatePayee}
          />
        </div>
        <div>
          <label className="field-label-muted">Amount (₹)</label>
          <Input
            type="number" step="0.01" min="0.01"
            value={amount}
            onChange={e => setAmount(e.target.value)}
          />
        </div>
        {error && <p className="danger-caption">{error}</p>}
        <div className="inline-actions">
          <Button variant="unstyled" onClick={onDone}
            className="edit-share-form-cancel">
            Cancel
          </Button>
          <Button variant="unstyled" onClick={handleSave} disabled={saving}
            className="edit-share-form-action">
            {saving ? 'Saving…' : 'Save'}
          </Button>
        </div>
      </div>
    </div>
  )
}
