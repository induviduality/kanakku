import { useState } from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createMemoryHistory, createRootRoute, createRoute, createRouter, RouterProvider } from '@tanstack/react-router'
import PiggyBankFormPage from '../pages/PiggyBankForm'
import Splits from '../pages/Splits'
import type { SplitFormModel } from '../features/splits/useSplitFormController'
import type { PiggyBankFormPageModel } from '../features/piggy-banks/usePiggyBankFormPageController'
import { http, HttpResponse } from 'msw'
import { server } from '../test/server'
import { ToastProvider, useToast } from '../lib/toast'
import { PeriodProvider } from '../lib/period-context'
import Payees from '../pages/Payees'
import type { PayeesPageModel } from '../features/payees/usePayeesPageController'
import { describe, expect, it, vi } from 'vitest'
import { PiggyBankForm } from '../features/piggy-banks/PiggyBankForm'
import type { PiggyBankFormModel } from '../features/piggy-banks/usePiggyBankFormController'
import { DesignProvider } from './provider'
import { ApplicationShell } from './ApplicationShell'
import { classicDesign } from './classic'
import type { Design } from './types'
import { Input } from '../ui/atoms/Input'
import { Button } from '../ui/atoms/Button'
import { DialogFrame } from '../ui/components/overlays/DialogFrame'
import * as Dialog from '@radix-ui/react-dialog'

const alternative: Design = {
  ...classicDesign,
  id: 'test-design',
}

function Draft() {
  const [value, setValue] = useState('')
  const [open, setOpen] = useState(false)
  return (
    <>
      <Input aria-label="Draft name" value={value} onChange={e => setValue(e.target.value)} />
      <Button onClick={() => setOpen(true)}>Review draft</Button>
      <DialogFrame open={open} onClose={() => setOpen(false)} variant="compact">
        <Dialog.Title>Review</Dialog.Title>
        <p>{value}</p>
      </DialogFrame>
    </>
  )
}

function AlternativeGoalForm({ name, setName, targetAmount, setTargetAmount, handleSubmit }: PiggyBankFormModel) {
  return (
    <form onSubmit={handleSubmit}>
      <input aria-label="Goal name" value={name} onChange={e => setName(e.target.value)} />
      <input aria-label="Goal amount" value={targetAmount} onChange={e => setTargetAmount(e.target.value)} />
      <button type="submit">Save alternative goal</button>
    </form>
  )
}

function AlternativePayees({ payees, createOpen, name, setName, handleCreate }: PayeesPageModel) {
  return (
    <>
      <div>{payees.map(payee => <span key={payee.id}>{payee.name}</span>)}</div>
      {createOpen && (
        <form onSubmit={handleCreate}>
          <input aria-label="Alternate payee name" value={name} onChange={e => setName(e.target.value)} required />
          <button type="submit">Save alternate payee</button>
        </form>
      )}
    </>
  )
}

describe('design switching', () => {
  it('updates native controls, shell and portaled dialog without remounting the draft', () => {
    const tree = (design: Design) => (
      <DesignProvider design={design}>
        <style>{`
          :root[data-design="classic"] .input { border-radius: 4px; }
          :root[data-design="test-design"] .input { border-radius: 0px; }
          :root[data-design="classic"] .dialog-content { max-width: 384px; }
          :root[data-design="test-design"] .dialog-content { max-width: 320px; }
        `}</style>
        <ApplicationShell isGuest><Draft /></ApplicationShell>
      </DesignProvider>
    )
    const { rerender } = render(tree(classicDesign))
    const input = screen.getByRole('textbox', { name: 'Draft name' })
    fireEvent.change(input, { target: { value: 'Unsubmitted draft' } })
    fireEvent.click(screen.getByRole('button', { name: 'Review draft' }))
    const dialog = screen.getByRole('dialog')
    expect(getComputedStyle(input).borderRadius).toBe('4px')
    expect(getComputedStyle(dialog).maxWidth).toBe('384px')
    rerender(tree(alternative))

    expect(document.documentElement).toHaveAttribute('data-design', 'test-design')
    expect(input).toHaveValue('Unsubmitted draft')
    expect(screen.getByRole('textbox', { name: 'Draft name', hidden: true })).toBe(input)
    expect(input).toHaveClass('input')
    expect(screen.getByRole('dialog')).toBe(dialog)
    expect(dialog).toHaveClass('dialog-content')
    expect(getComputedStyle(input).borderRadius).toBe('0px')
    expect(getComputedStyle(dialog).maxWidth).toBe('320px')
    expect(dialog).toHaveTextContent('Unsubmitted draft')
    expect(screen.getByRole('button', { name: 'Review draft', hidden: true })).toHaveClass('button')
    expect(document.querySelector('.application-shell')).toContainElement(input)

    rerender(tree(classicDesign))
    expect(document.documentElement).toHaveAttribute('data-design', 'classic')
    expect(input).toHaveClass('input')
    expect(input).toHaveValue('Unsubmitted draft')
    expect(screen.getByRole('dialog')).toBe(dialog)
  })

  it('preserves controlled financial form data when its renderer is replaced', () => {
    const onSubmit = vi.fn()
    const design: Design = { ...alternative, renderers: { PiggyBankForm: AlternativeGoalForm } }
    const tree = (selected: Design) => (
      <DesignProvider design={selected}>
        <PiggyBankForm variant="page" isLoading={false} cancel={null} submitLabel="Save" onSubmit={onSubmit} />
      </DesignProvider>
    )
    const { rerender } = render(tree(classicDesign))
    fireEvent.change(screen.getByLabelText('Name', { exact: true }), { target: { value: 'Holiday' } })
    fireEvent.change(screen.getByLabelText('Target amount'), { target: { value: '1250' } })
    rerender(tree(design))

    expect(screen.getByLabelText('Goal name')).toHaveValue('Holiday')
    expect(screen.getByLabelText('Goal amount')).toHaveValue('1250')
    fireEvent.click(screen.getByRole('button', { name: 'Save alternative goal' }))
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({
      name: 'Holiday', target_amount: '1250', currency: 'INR',
    }))
    rerender(tree(classicDesign))
    expect(screen.getByLabelText('Name', { exact: true })).toHaveValue('Holiday')
    expect(screen.getByLabelText('Target amount')).toHaveValue(1250)
  })


  it('preserves route query data and the pending create action across a page renderer replacement', async () => {
    let created: unknown
    server.use(http.post('/api/v1/payees', async ({ request }) => {
      created = await request.json()
      return HttpResponse.json({ id: 'test-payee', name: 'Draft merchant', type: 'merchant', is_active: true }, { status: 201 })
    }))
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
    const design: Design = { ...alternative, renderers: { PayeesPage: AlternativePayees } }
    const tree = (selected: Design) => (
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <PeriodProvider>
            <DesignProvider design={selected}><Payees /></DesignProvider>
          </PeriodProvider>
        </ToastProvider>
      </QueryClientProvider>
    )
    const { rerender } = render(tree(classicDesign))
    await screen.findAllByText('Swiggy')
    fireEvent.click(screen.getByRole('button', { name: /add payee/i }))
    fireEvent.change(await screen.findByLabelText(/^name$/i), { target: { value: 'Draft merchant' } })
    rerender(tree(design))

    expect(screen.getByText('Swiggy')).toBeInTheDocument()
    expect(screen.getByLabelText('Alternate payee name')).toHaveValue('Draft merchant')
    fireEvent.click(screen.getByRole('button', { name: 'Save alternate payee' }))
    await waitFor(() => expect(created).toEqual(expect.objectContaining({ name: 'Draft merchant', type: 'merchant' })))
    await waitFor(() => expect(screen.queryByLabelText('Alternate payee name')).not.toBeInTheDocument())
  })


  it('keeps a nested goal form draft when the entire form page renderer changes', async () => {
    function AlternateGoalPage({ form }: PiggyBankFormPageModel) {
      return <AlternativeGoalForm {...form} />
    }
    const root = createRootRoute()
    const route = createRoute({
      getParentRoute: () => root,
      path: '/piggy-banks/new',
      component: PiggyBankFormPage,
    })
    const router = createRouter({
      routeTree: root.addChildren([route]),
      history: createMemoryHistory({ initialEntries: ['/piggy-banks/new'] }),
    })
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const design: Design = { ...alternative, renderers: { PiggyBankFormPage: AlternateGoalPage } }
    const tree = (selected: Design) => (
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <PeriodProvider>
            <DesignProvider design={selected}><RouterProvider router={router} /></DesignProvider>
          </PeriodProvider>
        </ToastProvider>
      </QueryClientProvider>
    )
    const { rerender } = render(tree(classicDesign))
    fireEvent.change(await screen.findByLabelText('Name', { exact: true }), { target: { value: 'New laptop' } })
    fireEvent.change(screen.getByLabelText('Target amount'), { target: { value: '20000' } })
    rerender(tree(design))
    expect(screen.getByLabelText('Goal name')).toHaveValue('New laptop')
    expect(screen.getByLabelText('Goal amount')).toHaveValue('20000')
    rerender(tree(classicDesign))
    expect(screen.getByLabelText('Name', { exact: true })).toHaveValue('New laptop')
    expect(screen.getByLabelText('Target amount')).toHaveValue(20000)
  })


  it('keeps the create-split drawer and its unsubmitted draft mounted across replacement of the page and form renderers', async () => {
    function AlternateSplits() {
      return <p>Alternative split collection</p>
    }
    function AlternateSplitForm({ notes, setNotes }: SplitFormModel) {
      return <input aria-label="Alternate split notes" value={notes} onChange={e => setNotes(e.target.value)} />
    }
    const root = createRootRoute()
    const route = createRoute({ getParentRoute: () => root, path: '/splits', component: Splits })
    const router = createRouter({
      routeTree: root.addChildren([route]),
      history: createMemoryHistory({ initialEntries: ['/splits'] }),
    })
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const design: Design = {
      ...alternative,
      renderers: { SplitsPage: AlternateSplits, SplitForm: AlternateSplitForm },
    }
    const tree = (selected: Design) => (
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <PeriodProvider>
            <DesignProvider design={selected}><RouterProvider router={router} /></DesignProvider>
          </PeriodProvider>
        </ToastProvider>
      </QueryClientProvider>
    )
    const { rerender } = render(tree(classicDesign))
    fireEvent.click(await screen.findByRole('button', { name: /create split/i }))
    fireEvent.change(await screen.findByLabelText('Notes'), { target: { value: 'Unsubmitted dinner split' } })
    const dialog = screen.getByRole('dialog', { name: 'Create Split' })
    rerender(tree(design))
    expect(screen.getByText('Alternative split collection')).toBeInTheDocument()
    expect(screen.getByRole('dialog', { name: 'Create Split' })).toBe(dialog)
    expect(screen.getByLabelText('Alternate split notes')).toHaveValue('Unsubmitted dinner split')
    expect(dialog.querySelector('.drawer-body')).toBeTruthy()
    rerender(tree(classicDesign))
    expect(screen.getByLabelText('Notes')).toHaveValue('Unsubmitted dinner split')
  })


  it('updates active toast styling without restarting or losing the notification', () => {
    function Notify() {
      const { toast } = useToast()
      return <button onClick={() => toast('Saved draft')}>Notify</button>
    }
    const design: Design = {
      ...alternative,
    }
    const tree = (selected: Design) => (
      <DesignProvider design={selected}><ToastProvider><Notify /></ToastProvider></DesignProvider>
    )
    const { rerender } = render(tree(classicDesign))
    fireEvent.click(screen.getByRole('button', { name: 'Notify' }))
    const toast = screen.getByText('Saved draft').closest('li')
    expect(toast).toBeInTheDocument()
    rerender(tree(design))
    expect(screen.getByText('Saved draft').closest('li')).toBe(toast)
    expect(toast).toHaveClass('toast')
  })

})
