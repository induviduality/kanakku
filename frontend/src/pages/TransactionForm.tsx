import { useTransactionFormPageController } from '../features/transactions/useTransactionFormPageController'
import { TransactionFormView } from '../components/forms/TransactionForm'
import type { TransactionFormPageModel } from '../features/transactions/useTransactionFormPageController'
import { Button } from '../ui/atoms/Button'
import { FormPage } from '../ui/templates/FormPage'

export default function TransactionFormPage() {
  const model = useTransactionFormPageController()

  if (!model) return null
  return <TransactionFormPageContent {...model} />
}

function TransactionFormPageContent({
  isEditing,
  isLoading,
  form,
  onBack,
}: TransactionFormPageModel) {
  if (isEditing && isLoading) return <div className="form-page-loading">Loading transaction…</div>

  return (
    <FormPage
      className="financial-form-page"
      heading={
        <div className="form-page-heading">
          <Button variant="unstyled"
            onClick={onBack}
            className="form-page-back"
          >
            ← Back
          </Button>
          <h1 className="form-page-title">
            {isEditing ? 'Edit Transaction' : 'New Transaction'}
          </h1>
        </div>
      }
    >

      <TransactionFormView model={form} />
    </FormPage>
  )
}
