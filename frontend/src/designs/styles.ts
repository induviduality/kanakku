export type ButtonVariant = 'primary' | 'ghost' | 'destructive' | 'solid-primary' | 'solid-destructive' | 'outline' | 'unstyled'
export type FieldLabelVariant = 'standard' | 'muted' | 'muted-spaced' | 'compact' | 'caption'
export type DialogVariant = 'compact' | 'entity' | 'drawer'

export interface DesignStyles {
  button: Record<ButtonVariant, string>
  input: string
  fieldLabel: Record<FieldLabelVariant, string>
  iconButton: {
    size: Record<'compact' | 'default', string>
    base: string
    tone: Record<'default' | 'destructive', string>
    motion: string
  }
  dialog: Record<DialogVariant, { overlay: string; content: string }>
  shell: {
    root: string
    authenticated: string
    body: string
    main: string
  }
}
