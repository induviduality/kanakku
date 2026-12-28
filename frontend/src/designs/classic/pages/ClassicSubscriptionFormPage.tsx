import { Link } from '@tanstack/react-router'
import { SubscriptionForm } from '../../../features/subscriptions/SubscriptionForm'
import type { SubscriptionFormPageModel } from '../../../features/subscriptions/useSubscriptionFormPageController'
import { FormPage } from '../../../ui/templates/FormPage'

export function ClassicSubscriptionFormPage({
  isEdit,
  existing,
  isLoading,
  handleSubmit,
}: SubscriptionFormPageModel) {

  return (
    <FormPage
      as="div"
      className="p-6 max-w-lg mx-auto"
      back={
        <div className="mb-4">
          <Link to="/subscriptions" className="text-sm text-indigo-600 hover:underline">
            ← Back to subscriptions
          </Link>
        </div>
      }
      heading={
        <h1 className="text-2xl font-bold text-gray-900 mb-6">
          {isEdit ? 'Edit subscription' : 'New subscription'}
        </h1>
      }
    >
      <SubscriptionForm
        initial={existing}
        variant="page"
        isLoading={isLoading}
        onSubmit={handleSubmit}
        submitLabel={isEdit ? 'Save' : 'Create'}
        cancel={<Link to="/subscriptions" className="rounded px-4 py-2 text-sm text-gray-600 hover:bg-gray-100">Cancel</Link>}
      />
    </FormPage>
  )
}
