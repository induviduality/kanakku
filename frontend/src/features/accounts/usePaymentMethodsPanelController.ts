import { useState } from 'react'
import { useCreatePaymentMethod,useDeletePaymentMethod,usePaymentMethods,type Account,type PaymentMethod } from '../../api/accounts'
import { useToast } from '../../lib/toast'

export function usePaymentMethodsPanelController({ account }: { account: Account }) {
  const { data: methods = [], isLoading } = usePaymentMethods(account.id)
  const createPm = useCreatePaymentMethod(account.id)
  const deletePm = useDeletePaymentMethod(account.id)
  const { toast } = useToast()

  const [addOpen, setAddOpen] = useState(false)
  const [pmName, setPmName] = useState('')
  const [pmType, setPmType] = useState<PaymentMethod['type']>('debit_card')
  const [pmUpiApp, setPmUpiApp] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<PaymentMethod | null>(null)

  async function handleAddPm(e: React.FormEvent) {
    e.preventDefault()
    try {
      await createPm.mutateAsync({
        name: pmName,
        type: pmType,
        upi_app: pmType === 'upi' && pmUpiApp ? pmUpiApp : undefined,
      })
      setPmName('')
      setPmType('debit_card')
      setPmUpiApp('')
      setAddOpen(false)
      toast('Payment method added.')
    } catch {
      toast('Failed to add payment method. Please try again.', 'error')
    }
  }
  async function confirmDelete() {
    if (deleteTarget) {
      try {
        await deletePm.mutateAsync(deleteTarget.id)
        toast('Payment method deleted.')
      } catch {
        toast('Failed to delete payment method. Please try again.', 'error')
      }
    }
    setDeleteTarget(null)
  }

  return {
    confirmDelete,
    setAddOpen,
    isLoading,
    methods,
    setDeleteTarget,
    addOpen,
    handleAddPm,
    pmName,
    setPmName,
    pmType,
    setPmType,
    setPmUpiApp,
    pmUpiApp,
    createPmPending: createPm.isPending,
    deleteTarget,
  }
}

export type PaymentMethodsPanelModel = ReturnType<typeof usePaymentMethodsPanelController>
