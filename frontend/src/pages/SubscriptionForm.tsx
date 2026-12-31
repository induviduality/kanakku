import { useSubscriptionFormPageController } from '../features/subscriptions/useSubscriptionFormPageController'
import { Link } from '@tanstack/react-router'
import { SubscriptionFormView } from '../components/forms/SubscriptionForm'
import type { SubscriptionFormPageModel } from '../features/subscriptions/useSubscriptionFormPageController'
import { FormPage } from '../ui/templates/FormPage'

export default function SubscriptionFormPage() {
  const model = useSubscriptionFormPageController()

  return <SubscriptionFormPageContent {...model} />
}

function SubscriptionFormPageContent({
  isEdit,
  form,
}: SubscriptionFormPageModel) {

  return (
    <FormPage
      as="div"
      className="financial-form-page"
      back={
        <div className="section-spacing">
          <Link to="/subscriptions" className="action-link">
            ← Back to subscriptions
          </Link>
        </div>
      }
      heading={
        <h1 className="subscription-form-heading">
          {isEdit ? 'Edit subscription' : 'New subscription'}
        </h1>
      }
    >
      <SubscriptionFormView
        model={form}
        cancel={<Link to="/subscriptions" className="subscription-form-cancel">Cancel</Link>}
      />
    </FormPage>
  )
}
