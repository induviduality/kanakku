import { Link } from '@tanstack/react-router'
import { PiggyBankForm } from '../../../features/piggy-banks/PiggyBankForm'
import type { PiggyBankFormPageModel } from '../../../features/piggy-banks/usePiggyBankFormPageController'
import { FormPage } from '../../../ui/templates/FormPage'

export function ClassicPiggyBankFormPage({
  isEdit,
  existing,
  isLoading,
  handleSubmit,
}: PiggyBankFormPageModel) {

  return (
    <FormPage
      as="div"
      className="p-6 max-w-lg mx-auto"
      back={
        <div className="mb-4">
          <Link to="/piggy-banks" className="text-sm text-indigo-600 hover:underline">
            ← Back to savings goals
          </Link>
        </div>
      }
      heading={
        <h1 className="text-2xl font-bold text-gray-900 mb-6">
          {isEdit ? 'Edit savings goal' : 'New savings goal'}
        </h1>
      }
    >
      <PiggyBankForm
        initial={existing}
        variant="page"
        isLoading={isLoading}
        onSubmit={handleSubmit}
        submitLabel={isEdit ? 'Save' : 'Create'}
        cancel={<Link to="/piggy-banks" className="rounded px-4 py-2 text-sm text-gray-600 hover:bg-gray-100">Cancel</Link>}
      />
    </FormPage>
  )
}
