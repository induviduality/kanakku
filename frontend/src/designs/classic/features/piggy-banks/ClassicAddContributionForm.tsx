import type { ContributionType } from '../../../../api/piggy_banks'
import type { AddContributionFormModel } from '../../../../features/piggy-banks/useAddContributionFormController'
import { Button } from '../../../../ui/atoms/Button'
import { Input } from '../../../../ui/atoms/Input'
import { Select } from '../../../../ui/atoms/Select'

export function ClassicAddContributionForm({
  handleSubmit,
  txnId,
  setTxnId,
  type,
  setType,
  amount,
  setAmount,
  date,
  setDate,
  onDone,
  isPending,
}: AddContributionFormModel) {
  return (
    <form onSubmit={handleSubmit} className="space-y-3 border rounded p-4 bg-gray-50">
      <h3 className="font-medium text-gray-800">Add contribution</h3>
      <div>
        <label htmlFor="txn-id" className="block text-xs text-gray-600">Transaction ID</label>
        <Input variant="unstyled"
          id="txn-id"
          value={txnId}
          onChange={(e) => setTxnId(e.target.value)}
          required
          placeholder="UUID of the transaction"
          className="mt-1 block w-full rounded border border-gray-300 px-3 py-1.5 text-sm"
        />
      </div>
      <div className="grid grid-cols-3 gap-2">
        <div>
          <label htmlFor="contrib-type" className="block text-xs text-gray-600">Type</label>
          <Select variant="unstyled"
            id="contrib-type"
            value={type}
            onChange={(e) => setType(e.target.value as ContributionType)}
            className="mt-1 block w-full rounded border border-gray-300 px-2 py-1.5 text-sm"
          >
            <option value="expense">expense</option>
            <option value="transfer">transfer</option>
          </Select>
        </div>
        <div>
          <label htmlFor="contrib-amount" className="block text-xs text-gray-600">Amount</label>
          <Input variant="unstyled"
            id="contrib-amount"
            type="number"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            className="mt-1 block w-full rounded border border-gray-300 px-2 py-1.5 text-sm"
          />
        </div>
        <div>
          <label htmlFor="contrib-date" className="block text-xs text-gray-600">Date</label>
          <Input variant="unstyled"
            id="contrib-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
            className="mt-1 block w-full rounded border border-gray-300 px-2 py-1.5 text-sm"
          />
        </div>
      </div>
      <div className="flex gap-2 justify-end">
        <Button variant="unstyled"
          type="button"
          onClick={onDone}
          className="rounded px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-200"
        >
          Cancel
        </Button>
        <Button variant="unstyled"
          type="submit"
          disabled={isPending}
          className="rounded bg-indigo-600 px-3 py-1.5 text-sm text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          Add
        </Button>
      </div>
    </form>
  )
}
