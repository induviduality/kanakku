import { usePiggyBankFormPageController } from '../features/piggy-banks/usePiggyBankFormPageController'
import { Link } from '@tanstack/react-router'
import { PiggyBankFormView } from '../components/forms/PiggyBankForm'
import type { PiggyBankFormPageModel } from '../features/piggy-banks/usePiggyBankFormPageController'
import { FormPage } from '../ui/templates/FormPage'

export default function PiggyBankFormPage() {
  const model = usePiggyBankFormPageController()

  return <PiggyBankFormPageContent {...model} />
}

function PiggyBankFormPageContent({
  isEdit,
  form,
}: PiggyBankFormPageModel) {

  return (
    <FormPage
      as="div"
      className="financial-form-page"
      back={
        <div className="section-spacing">
          <Link to="/piggy-banks" className="action-link">
            ← Back to savings goals
          </Link>
        </div>
      }
      heading={
        <h1 className="piggy-bank-form-heading">
          {isEdit ? 'Edit savings goal' : 'New savings goal'}
        </h1>
      }
    >
      <PiggyBankFormView
        model={form}
        cancel={<Link to="/piggy-banks" className="piggy-bank-form-cancel">Cancel</Link>}
      />
    </FormPage>
  )
}
