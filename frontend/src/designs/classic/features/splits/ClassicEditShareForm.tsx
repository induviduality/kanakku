import Autocomplete from '../../../../ui/components/selection/Autocomplete'
import type { EditShareFormModel } from '../../../../features/splits/useEditShareFormController'
import { Button } from '../../../../ui/atoms/Button'
import { Input } from '../../../../ui/atoms/Input'

export function ClassicEditShareForm({
  payeeOptions, payeeId, setPayeeId, onCreatePayee,
  amount, setAmount, error, onDone, handleSave, saving,
}: EditShareFormModel) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-surface rounded-xl shadow-xl p-6 w-80 space-y-3">
        <h3 className="text-base font-semibold text-fg">Edit share</h3>
        <div>
          <label className="block text-sm text-fg-muted mb-1">Payee</label>
          <Autocomplete
            options={payeeOptions}
            value={payeeId}
            onChange={setPayeeId}
            placeholder="Search or create payee…"
            onInlineCreate={onCreatePayee}
          />
        </div>
        <div>
          <label className="block text-sm text-fg-muted mb-1">Amount (₹)</label>
          <Input
            type="number" step="0.01" min="0.01"
            value={amount}
            onChange={e => setAmount(e.target.value)}
          />
        </div>
        {error && <p className="text-xs text-negative-dim">{error}</p>}
        <div className="flex gap-2">
          <Button variant="unstyled" onClick={onDone}
            className="flex-1 rounded-md border border-border px-3 py-1.5 text-sm text-fg">
            Cancel
          </Button>
          <Button variant="unstyled" onClick={handleSave} disabled={saving}
            className="flex-1 rounded-md bg-accent-dim px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50">
            {saving ? 'Saving…' : 'Save'}
          </Button>
        </div>
      </div>
    </div>
  )
}
