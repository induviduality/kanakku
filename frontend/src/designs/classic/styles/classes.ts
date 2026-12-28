import type { DesignStyles } from '../../styles'

export const classicStyles: DesignStyles = {
  button: {
    primary: 'kk-btn-primary',
    ghost: 'kk-btn-ghost',
    destructive: 'kk-btn-danger',
    'solid-primary': 'rounded-md px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700',
    'solid-destructive': 'rounded-md px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700',
    outline: 'rounded-md px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 hover:bg-gray-50',
    unstyled: '',
  },
  input: 'kk-input',
  fieldLabel: {
    standard: 'block text-sm font-medium text-gray-700',
    muted: 'block text-sm font-medium text-fg-muted',
    'muted-spaced': 'block text-sm font-medium text-fg-muted mb-1',
    compact: 'block text-xs font-medium text-gray-600 mb-1',
    caption: 'kk-label block mb-1',
  },
  iconButton: {
    size: { compact: 'p-1', default: 'p-1.5' },
    base: 'rounded text-fg-muted',
    tone: {
      default: 'hover:text-fg hover:bg-surface-2',
      destructive: 'hover:text-negative-dim hover:bg-negative/10',
    },
    motion: 'transition-colors',
  },
  dialog: {
    compact: {
      overlay: 'fixed inset-0 bg-black/40 z-40',
      content: 'fixed left-1/2 top-1/2 z-50 w-full max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-xl bg-white p-6 shadow-lg focus:outline-none',
    },
    entity: {
      overlay: 'fixed inset-0 bg-black/40 z-40',
      content: 'fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl bg-white shadow-lg focus:outline-none flex flex-col max-h-[90vh]',
    },
    drawer: {
      overlay: 'fixed inset-0 z-40 bg-black/50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 duration-200',
      content: 'fixed inset-y-0 right-0 z-50 flex w-full max-w-[480px] flex-col border-l border-border bg-surface-1 shadow-2xl focus:outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:slide-in-from-right data-[state=closed]:slide-out-to-right duration-300',
    },
  },
  shell: {
    root: 'relative z-[2] min-h-svh flex flex-col',
    authenticated: ' pb-14 md:pb-0',
    body: 'flex flex-1 min-h-0',
    main: 'flex-1 min-w-0 overflow-y-auto',
  },
}
