import type { RawImportRecord } from '../../api/imports'

export function parsedField(record: RawImportRecord, field: string): string {
  const val = record.parsed_json?.[field]
  return val != null ? String(val) : ''
}

export function getDuplicateIds(record: RawImportRecord): string[] {
  const ids = record.parsed_json?.['_duplicate_transaction_ids']
  return Array.isArray(ids) ? ids as string[] : []
}
