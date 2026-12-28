import TransactionFormComponent from '../../../components/forms/TransactionForm'
import type { TransactionFormPageModel } from '../../../features/transactions/useTransactionFormPageController'
import { Button } from '../../../ui/atoms/Button'
import { FormPage } from '../../../ui/templates/FormPage'

export function ClassicTransactionFormPage({
  isEditing,
  isLoading,
  router,
  txn,
  handleSubmit,
  createTxnPending,
  patchTxnPending,
}: TransactionFormPageModel) {
  if (isEditing && isLoading) return <div className="p-8 text-gray-500">Loading transaction…</div>

  return (
    <FormPage
      className="p-6 max-w-lg mx-auto"
      heading={
        <div className="mb-6 flex items-center gap-3">
          <Button variant="unstyled"
            onClick={() => router.history.back()}
            className="text-sm text-gray-500 hover:text-gray-700"
          >
            ← Back
          </Button>
          <h1 className="text-2xl font-bold text-gray-900">
            {isEditing ? 'Edit Transaction' : 'New Transaction'}
          </h1>
        </div>
      }
    >

      <TransactionFormComponent
        initial={txn}
        onSubmit={handleSubmit}
        submitLabel={isEditing ? 'Update' : 'Add transaction'}
        isSubmitting={createTxnPending || patchTxnPending}
      />
    </FormPage>
  )
}
