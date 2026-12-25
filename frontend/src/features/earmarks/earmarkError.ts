/** Preserve the existing API error presentation while sharing it across the two editors. */
export function earmarkError(error: unknown, fallback: string): string {
  return (error as { response?: { data?: { detail?: string } } } | null)?.response?.data?.detail || fallback
}
