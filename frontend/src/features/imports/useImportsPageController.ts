import { useGetImportBatches } from '../../api/imports'

export function useImportsPageController() {
  const { data: batches, isLoading } = useGetImportBatches()
  return {
    isLoading,
    batches,
  }
}

export type ImportsPageModel = ReturnType<typeof useImportsPageController>
