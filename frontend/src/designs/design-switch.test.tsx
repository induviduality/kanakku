import { useState } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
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
  styles: {
    ...classicDesign.styles,
    input: 'test-input',
    button: { ...classicDesign.styles.button, primary: 'test-action' },
    shell: { ...classicDesign.styles.shell, root: 'test-shell' },
    dialog: {
      ...classicDesign.styles.dialog,
      compact: { overlay: 'test-overlay', content: 'test-dialog' },
    },
  },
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

describe('design switching', () => {
  it('updates native controls, shell and portaled dialog without remounting the draft', () => {
    const tree = (design: Design) => (
      <DesignProvider design={design}>
        <ApplicationShell isGuest><Draft /></ApplicationShell>
      </DesignProvider>
    )
    const { rerender } = render(tree(classicDesign))
    const input = screen.getByRole('textbox', { name: 'Draft name' })
    fireEvent.change(input, { target: { value: 'Unsubmitted draft' } })
    fireEvent.click(screen.getByRole('button', { name: 'Review draft' }))
    const dialog = screen.getByRole('dialog')
    rerender(tree(alternative))

    expect(document.documentElement).toHaveAttribute('data-design', 'test-design')
    expect(input).toHaveValue('Unsubmitted draft')
    expect(input).toHaveClass('test-input')
    expect(screen.getByRole('dialog')).toBe(dialog)
    expect(dialog).toHaveClass('test-dialog')
    expect(dialog).toHaveTextContent('Unsubmitted draft')
    expect(screen.getByRole('button', { name: 'Review draft', hidden: true })).toHaveClass('test-action')
    expect(document.querySelector('.test-shell')).toContainElement(input)

    rerender(tree(classicDesign))
    expect(document.documentElement).toHaveAttribute('data-design', 'classic')
    expect(input).toHaveClass('kk-input')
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

})
