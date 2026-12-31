import { useRecordRowController } from '../../features/imports/useRecordRowController'
import { parsedField } from '../../features/imports/importFields'
import type { RecordRowModel } from '../../features/imports/useRecordRowController'
import { Button } from '../../ui/atoms/Button'
import { Input } from '../../ui/atoms/Input'
import { Select } from '../../ui/atoms/Select'

export function RecordRow(props: Parameters<typeof useRecordRowController>[0]) {
  const model = useRecordRowController(props)

  return <RecordRowContent {...model} />
}

function RecordRowContent({
  isFailed,
  isSelectable,
  record,
  selected,
  onToggle,
  editing,
  description,
  setDescription,
  editingName,
  saveNameEdit,
  setEditingName,
  isPending,
  importError,
  amount,
  setAmount,
  type,
  setType,
  toAccountId,
  setToAccountId,
  destAccounts,
  txnType,
  toDest,
  saveEdit,
  patchMutationPending,
  setEditing,
  onResolve,
  suggestion,
  applySuggestion,
}: RecordRowModel) {

  return (
    <tr className={`record-row-row ${isFailed ? "record-row-row-active" : ""}`}>
      <td className="record-row-cell">
        {isSelectable && (
          <Input variant="unstyled"
            type="checkbox"
            aria-label={`select record ${record.id}`}
            checked={selected}
            onChange={onToggle}
            className="record-row-field"
          />
        )}
      </td>
      <td className="numeric-text record-row-cell-small">
        {parsedField(record, 'date')}
      </td>
      <td className="record-row-cell-layout">
        {editing ? (
          <Input
            value={description}
            onChange={e => setDescription(e.target.value)}
            className="record-row-field-small"
          />
        ) : editingName ? (
          <Input
            autoFocus
            value={description}
            onChange={e => setDescription(e.target.value)}
            onBlur={saveNameEdit}
            onKeyDown={e => {
              if (e.key === 'Enter') { e.preventDefault(); saveNameEdit() }
              if (e.key === 'Escape') { setDescription(parsedField(record, 'description')); setEditingName(false) }
            }}
            className="record-row-field-small-wide"
          />
        ) : (
          <>
            <span
              className={`record-row-text ${isPending ? "record-row-content-active" : ""}`}
              onDoubleClick={() => isPending && setEditingName(true)}
              title={isPending ? 'Double-click to edit name' : undefined}
            >
              {parsedField(record, 'description') || '—'}
            </span>
            {isFailed && importError && (
              <span className="record-row-caption" role="alert">
                {importError}
              </span>
            )}
          </>
        )}
      </td>
      <td className="record-row-cell-right">
        {editing ? (
          <Input
            type="number"
            step="0.01"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            className="record-row-field-right-small"
          />
        ) : (
          <span className="numeric-text record-row-text-layout">
            ₹{Number(parsedField(record, 'amount')).toLocaleString('en-IN')}
          </span>
        )}
      </td>
      <td className="record-row-cell">
        {editing ? (
          <div className="record-row-row-vertical-compact">
            <Select
              value={type}
              onChange={e => setType(e.target.value)}
              className="record-row-category-select"
            >
              <option value="expense">expense</option>
              <option value="income">income</option>
              <option value="transfer">transfer</option>
              <option value="opening_balance">opening balance</option>
            </Select>
            {type === 'transfer' && (
              <Select
                aria-label="destination account"
                value={toAccountId}
                onChange={e => setToAccountId(e.target.value)}
                className="record-row-category-select"
              >
                <option value="">To account…</option>
                {destAccounts.map(a => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </Select>
            )}
          </div>
        ) : (
          <div className="record-row-row-vertical">
            <span className={`badge ${txnType === 'income' ? "badge-positive" : txnType === 'opening_balance' ? "badge-accent" : txnType === 'transfer' ? "badge-accent" : "badge-negative"}`}>
              {txnType === 'opening_balance' ? 'opening bal.' : txnType}
            </span>
            {txnType === 'transfer' && toDest && (
              <span className="record-row-caption-muted">→ {toDest.name}</span>
            )}
          </div>
        )}
      </td>
      <td className="record-row-cell-small-px-3-py-2-5-text-xs">
        {record.confidence && (
          <span className="record-row-text-detail record-confidence" data-confidence={record.confidence}>
            {record.confidence}
          </span>
        )}
      </td>
      <td className="record-row-cell">
        {isPending && (
          editing ? (
            <div className="compact-actions">
              <Button
                onClick={saveEdit}
                disabled={patchMutationPending}
                className="record-row-save"
              >
                Save
              </Button>
              <Button variant="ghost" onClick={() => setEditing(false)} className="record-row-cancel">
                Cancel
              </Button>
            </div>
          ) : (
            <div className="record-row-row-centered">
              {record.status === 'duplicate' && onResolve ? (
                <Button variant="unstyled"
                  onClick={onResolve}
                  className="record-row-resolve"
                >
                  Resolve
                </Button>
              ) : (
                <Button variant="unstyled" onClick={() => setEditing(true)} className="record-row-edit">
                  Edit
                </Button>
              )}
              {suggestion && txnType === 'expense' && (
                <Button variant="unstyled"
                  onClick={applySuggestion}
                  disabled={patchMutationPending}
                  title="This debit matches a recent credit on your card/loan — likely the bill payment."
                  className="record-row-this-debit-matches-recent"
                >
                  ↔ Transfer to {suggestion.to_account_name}?
                </Button>
              )}
            </div>
          )
        )}
      </td>
    </tr>
  )
}
