import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Pencil, Trash2 } from 'lucide-react'
import { DesignProvider } from '../designs/provider'
import { Button } from '../ui/atoms/Button'
import { IconButton } from '../ui/atoms/IconButton'
import { Input } from '../ui/atoms/Input'
import ConfirmDialog from '../ui/components/overlays/ConfirmDialog'
import { EmptyState } from '../ui/molecules/EmptyState'
import '../index.css'

export function Gallery() {
  const [confirmOpen, setConfirmOpen] = useState(false)

  return (
    <main className="max-w-3xl mx-auto p-4 md:p-6 space-y-6">
      <h1 className="text-xl font-bold text-fg">Classic UI gallery</h1>
      <section className="kk-panel space-y-4">
        <h2 className="kk-section-label">Actions</h2>
        <div className="flex flex-wrap gap-2 items-center">
          <Button>Primary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive" onClick={() => setConfirmOpen(true)}>Delete</Button>
          <Button disabled className="disabled:opacity-50">Disabled</Button>
          <Button variant="solid-primary">Solid primary</Button>
          <Button variant="outline">Cancel</Button>
          <IconButton aria-label="Edit"><Pencil className="w-4 h-4" /></IconButton>
          <IconButton tone="destructive" aria-label="Remove"><Trash2 className="w-4 h-4" /></IconButton>
        </div>
      </section>
      <section className="kk-panel space-y-4">
        <h2 className="kk-section-label">Inputs</h2>
        <label className="block">
          <span className="text-sm text-fg-muted">Name</span>
          <Input placeholder="Enter a name" />
        </label>
        <label className="block">
          <span className="text-sm text-fg-muted">Disabled</span>
          <Input disabled defaultValue="Example" />
        </label>
      </section>
      <section className="kk-card">
        <EmptyState title="No items yet" description="Example empty state" action={<Button>Create item</Button>} />
      </section>
      <ConfirmDialog
        open={confirmOpen}
        title="Delete example"
        description="This is a gallery-only example."
        isDestructive
        confirmLabel="Delete"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => setConfirmOpen(false)}
      />
    </main>
  )
}

if (import.meta.env.DEV) {
  createRoot(document.getElementById('root')!).render(<DesignProvider><Gallery /></DesignProvider>)
}
