import { CollectionPage } from '../ui/templates/CollectionPage'
import { CollectionHeader } from '../ui/templates/CollectionHeader'
import { FormField } from '../ui/molecules/FormField'
import { ProgressRing } from '../ui/atoms/ProgressRing'
import { Input } from '../ui/atoms/Input'
import { Button } from '../ui/atoms/Button'
import { useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import {
  useGetPiggyBanks,
  useCreatePiggyBank,
  useDeletePiggyBank,
  type PiggyBank,
  type PiggyBankCreate,
} from '../api/piggy_banks'
import ConfirmDialog from '../components/ConfirmDialog'
import { EmptyState } from '../components/EmptyState'
import { PiggyBankDrawer } from '../components/drawers/PiggyBankDrawer'
import { useToast } from '../lib/toast'


function PiggyBankForm({
  onSubmit,
  onCancel,
  isLoading,
}: {
  onSubmit: (data: PiggyBankCreate) => void
  onCancel: () => void
  isLoading: boolean
}) {
  const [name, setName] = useState('')
  const [targetAmount, setTargetAmount] = useState('')
  const [currency, setCurrency] = useState('INR')
  const [dateStarted, setDateStarted] = useState('')
  const [targetDate, setTargetDate] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    onSubmit({
      name,
      target_amount: targetAmount,
      currency,
      date_started: dateStarted || undefined,
      target_date: targetDate || undefined,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField label="Name" htmlFor="pig-name">
        <Input variant="unstyled"
          id="pig-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="mt-1 block w-full rounded border border-gray-300 px-3 py-2 text-sm"
        />
      </FormField>
      <div className="grid grid-cols-2 gap-3">
        <FormField label="Target amount" htmlFor="pig-target">
          <Input variant="unstyled"
            id="pig-target"
            type="number"
            step="0.01"
            value={targetAmount}
            onChange={(e) => setTargetAmount(e.target.value)}
            required
            className="mt-1 block w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>
        <FormField label="Currency" htmlFor="pig-currency">
          <Input variant="unstyled"
            id="pig-currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            required
            className="mt-1 block w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <FormField label="Date started (optional)" htmlFor="pig-started">
          <Input variant="unstyled"
            id="pig-started"
            type="date"
            value={dateStarted}
            onChange={(e) => setDateStarted(e.target.value)}
            className="mt-1 block w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>
        <FormField label="Target date (optional)" htmlFor="pig-date">
          <Input variant="unstyled"
            id="pig-date"
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="mt-1 block w-full rounded border border-gray-300 px-3 py-2 text-sm"
          />
        </FormField>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="unstyled"
          type="button"
          onClick={onCancel}
          className="rounded px-4 py-2 text-sm text-gray-600 hover:bg-gray-100"
        >
          Cancel
        </Button>
        <Button variant="unstyled"
          type="submit"
          disabled={isLoading}
          className="rounded bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          Add
        </Button>
      </div>
    </form>
  )
}

export default function PiggyBanks() {
  const { data: piggyBanks, isLoading } = useGetPiggyBanks()
  const createMutation = useCreatePiggyBank()
  const deleteMutation = useDeletePiggyBank()
  const { toast } = useToast()
  const [showForm, setShowForm] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<PiggyBank | null>(null)
  const [drawerPiggyId, setDrawerPiggyId] = useState<string | null>(null)

  if (isLoading) return <p className="p-8 text-gray-500">Loading piggy banks…</p>

  return (
    <CollectionPage
      as="div"
      className="p-6 max-w-3xl mx-auto"
      header={
        <CollectionHeader
          title="Piggy Banks"
          actions={
            <Button variant="unstyled"
              onClick={() => setShowForm(true)}
              className="rounded bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-700"
            >
              Add piggy bank
            </Button>
          }
        />
      }
    >

      {showForm && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4">New piggy bank</h2>
            <PiggyBankForm
              onSubmit={(data) => {
                createMutation.mutate(data, {
                  onSuccess: () => { setShowForm(false); toast('Piggy bank created.') },
                  onError: () => toast('Failed to create piggy bank. Please try again.', 'error'),
                })
              }}
              onCancel={() => setShowForm(false)}
              isLoading={createMutation.isPending}
            />
          </div>
        </div>
      )}

      {(!piggyBanks || piggyBanks.length === 0) ? (
        <EmptyState title="No savings goals yet" description="Create a piggy bank to start saving towards a goal." />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {piggyBanks.map((pig) => (
            <li
              key={pig.id}
              className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm cursor-pointer hover:border-indigo-200 transition-colors"
              onClick={() => setDrawerPiggyId(pig.id)}
            >
              <div className="flex items-center gap-4">
                <ProgressRing pct={pig.progress_pct} />
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-gray-900">{pig.name}</p>
                  {pig.is_completed && (
                    <span className="ml-2 inline-block rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-800">
                      Completed!
                    </span>
                  )}
                  <p className="mt-1 text-sm text-gray-600">
                    {pig.currency} {pig.current_amount} / {pig.target_amount}
                  </p>
                  {pig.date_started && (
                    <p className="text-xs text-gray-400">Started: {pig.date_started}</p>
                  )}
                  {pig.target_date && (
                    <p className="text-xs text-gray-400">Target: {pig.target_date}</p>
                  )}
                </div>
              </div>
              <div className="mt-3 flex justify-end gap-1" onClick={e => e.stopPropagation()}>
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                <Link
                  to={`/piggy-banks/${pig.id}/edit` as any}
                  className="p-1.5 rounded text-fg-muted hover:text-fg hover:bg-surface-2 transition-colors"
                  title="Edit"
                >
                  <Pencil className="w-4 h-4" />
                </Link>
                <Button variant="unstyled"
                  onClick={() => setDeleteTarget(pig)}
                  className="p-1.5 rounded text-fg-muted hover:text-negative-dim hover:bg-negative/10 transition-colors"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {deleteTarget && (
        <ConfirmDialog
          open
          title="Delete piggy bank"
          description={`Delete "${deleteTarget.name}"? This can be undone within 30 days.`}
          confirmLabel="Delete"
          isDestructive
          onConfirm={() => {
            deleteMutation.mutate(deleteTarget.id, {
              onSuccess: () => { setDeleteTarget(null); toast('Piggy bank deleted.') },
              onError: () => toast('Failed to delete piggy bank. Please try again.', 'error'),
            })
          }}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

      <PiggyBankDrawer piggyId={drawerPiggyId} onClose={() => setDrawerPiggyId(null)} />
    </CollectionPage>
  )
}
