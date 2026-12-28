import { useAddContributionFormController } from '../../features/piggy-banks/useAddContributionFormController'
import type { ContributionType } from '../../api/piggy_banks'
import type { AddContributionFormModel } from '../../features/piggy-banks/useAddContributionFormController'
import { Button } from '../../ui/atoms/Button'
import { Input } from '../../ui/atoms/Input'
import { Select } from '../../ui/atoms/Select'

export function AddContributionForm(props: Parameters<typeof useAddContributionFormController>[0]) {
  const model = useAddContributionFormController(props)

  return <AddContributionFormContent {...model} />
}

function AddContributionFormContent({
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
    <form onSubmit={handleSubmit} className="add-contribution-form-form">
      <h3 className="add-contribution-form-add-contribution">Add contribution</h3>
      <div>
        <label htmlFor="txn-id" className="field-label-compact">Transaction ID</label>
        <Input variant="unstyled"
          id="txn-id"
          value={txnId}
          onChange={(e) => setTxnId(e.target.value)}
          required
          placeholder="UUID of the transaction"
          className="add-contribution-form-txn-id"
        />
      </div>
      <div className="add-contribution-form-grid">
        <div>
          <label htmlFor="contrib-type" className="field-label-compact">Type</label>
          <Select variant="unstyled"
            id="contrib-type"
            value={type}
            onChange={(e) => setType(e.target.value as ContributionType)}
            className="add-contribution-form-contrib-type"
          >
            <option value="expense">expense</option>
            <option value="transfer">transfer</option>
          </Select>
        </div>
        <div>
          <label htmlFor="contrib-amount" className="field-label-compact">Amount</label>
          <Input variant="unstyled"
            id="contrib-amount"
            type="number"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            className="add-contribution-form-contrib-type"
          />
        </div>
        <div>
          <label htmlFor="contrib-date" className="field-label-compact">Date</label>
          <Input variant="unstyled"
            id="contrib-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
            className="add-contribution-form-contrib-type"
          />
        </div>
      </div>
      <div className="add-contribution-form-row">
        <Button variant="unstyled"
          type="button"
          onClick={onDone}
          className="add-contribution-form-cancel"
        >
          Cancel
        </Button>
        <Button variant="unstyled"
          type="submit"
          disabled={isPending}
          className="add-contribution-form-add"
        >
          Add
        </Button>
      </div>
    </form>
  )
}
